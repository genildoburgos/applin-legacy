import { Injectable, Logger } from '@nestjs/common';
import { ResumesService } from '../../resumes/resumes.service';
import { AnalysisService } from '../../resumes/analysis.service';
import { PersonalizedRecoveryData } from './personalized-recovery-data.interface';
import { AtsSkillGroup } from '../../../infrastructure/ai/extraction-agent/extract-cv.types';

/** Stopwords em português e inglês para filtragem de tokens do job description. */
const STOPWORDS = new Set([
  // Português
  'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'com', 'por',
  'para', 'que', 'se', 'ou', 'um', 'uma', 'os', 'as', 'ao', 'aos', 'pelo', 'pela',
  'entre', 'sobre', 'como', 'mais', 'muito', 'ser', 'ter', 'sua', 'seu', 'seus',
  'suas', 'este', 'esta', 'esse', 'essa', 'isso', 'aqui', 'ali', 'bem', 'já',
  'também', 'ainda', 'pode', 'deve', 'será', 'são', 'foi', 'está', 'há',
  'não', 'sim', 'ele', 'ela', 'nós', 'eles', 'elas', 'você', 'vocês',
  'até', 'após', 'antes', 'durante', 'quando', 'onde', 'porque', 'porém',
  'mas', 'nem', 'nosso', 'nossa', 'nossos', 'nossas', 'todo', 'toda', 'todos',
  'todas', 'cada', 'outro', 'outra', 'outros', 'outras', 'meu', 'minha',
  // Inglês
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her',
  'was', 'one', 'our', 'out', 'has', 'have', 'been', 'some', 'them', 'than',
  'its', 'over', 'such', 'that', 'this', 'with', 'will', 'each', 'from',
  'they', 'been', 'would', 'there', 'their', 'what', 'about', 'which', 'when',
  'make', 'like', 'time', 'just', 'know', 'take', 'people', 'into', 'year',
  'your', 'good', 'could', 'give', 'most', 'only', 'tell', 'very',
  // Termos genéricos de vagas
  'vaga', 'empresa', 'candidato', 'requisitos', 'responsabilidades',
  'desejável', 'obrigatório', 'diferencial', 'experiência', 'conhecimento',
  'habilidade', 'área', 'atuação', 'profissional', 'anos', 'meses',
  'trabalho', 'equipe', 'time', 'projeto', 'projetos', 'atividades',
  'superior', 'completo', 'cursando', 'formação', 'graduação',
]);

/** Padrões comuns de keywords tech que devem ser capturados como "missing". */
const TECH_KEYWORD_INDICATORS = new Set([
  'js', 'ts', 'css', 'html', 'sql', 'api', 'rest', 'graphql', 'grpc',
  'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'k8s', 'ci/cd', 'cicd',
  'git', 'linux', 'python', 'java', 'node', 'react', 'angular', 'vue',
  'typescript', 'javascript', 'golang', 'rust', 'ruby', 'php', 'swift',
  'kotlin', 'flutter', 'dart', 'terraform', 'ansible', 'jenkins',
  'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'kafka',
  'rabbitmq', 'dynamodb', 'firebase', 'supabase', 'prisma', 'typeorm',
  'nestjs', 'express', 'fastify', 'spring', 'django', 'flask', 'rails',
  'nextjs', 'nuxt', 'svelte', 'tailwind', 'bootstrap', 'sass', 'less',
  'webpack', 'vite', 'babel', 'jest', 'mocha', 'cypress', 'selenium',
  'figma', 'sketch', 'adobe', 'photoshop', 'illustrator',
  'scrum', 'kanban', 'agile', 'jira', 'confluence', 'notion',
  'microservices', 'microsserviços', 'serverless', 'devops', 'sre',
  'machine learning', 'deep learning', 'nlp', 'data science',
  'power bi', 'tableau', 'excel', 'sap', 'salesforce', 'hubspot',
]);

@Injectable()
export class RecoveryEmailEnricher {
  private readonly logger = new Logger(RecoveryEmailEnricher.name);

  constructor(
    private readonly resumesService: ResumesService,
    private readonly analysisService: AnalysisService,
  ) {}

  /**
   * Enrich recovery email with personalized data from resume analysis.
   * Returns null on any failure (graceful degradation).
   */
  async enrichRecoveryEmailData(
    resumeId: string,
  ): Promise<PersonalizedRecoveryData | null> {
    try {
      // Step 1: Fetch resume entity
      const resume = await this.resumesService.findOne(resumeId);
      if (!resume) return null;

      // Step 2: Fetch analysis entity
      const analysis = await this.analysisService.getByResumeId(resumeId);

      // Step 3: Determine alignmentScore (prefer analysis, fallback to resume)
      const alignmentScore =
        analysis?.alignmentScore ?? resume.alignmentScore ?? null;
      if (alignmentScore === null || alignmentScore === undefined) return null;

      // Step 4: Extract skills and jobDescription from resume
      const resumeData = resume.data as Record<string, unknown> | null;
      const skills = (resumeData?.skills as AtsSkillGroup[] | undefined) ?? [];
      const jobDescription = resume.jobDescription ?? '';

      // Step 5: Derive keywords (only if jobDescription exists)
      let matched: string[] = [];
      let missing: string[] = [];
      if (jobDescription && skills.length > 0) {
        const keywords = deriveKeywords(skills, jobDescription);
        matched = keywords.matched;
        missing = keywords.missing;
      }

      // Step 6: Extract job title
      const jobTitle = jobDescription ? extractJobTitle(jobDescription) : null;

      // Step 7: Build teaser (partial data)
      return {
        alignmentScore: Math.round(Math.min(100, Math.max(0, alignmentScore))),
        jobTitle,
        matchedKeywords: matched.slice(0, 5),
        missingKeywords: missing.slice(0, 3),
        totalMatchedCount: matched.length,
        totalMissingCount: missing.length,
      };
    } catch (error) {
      this.logger.warn(
        `Failed to enrich recovery email for resumeId=${resumeId}: ${
          error instanceof Error ? error.message : 'unknown'
        }`,
      );
      return null;
    }
  }
}

// ---------------------------------------------------------------------------
// Pure helper functions (exported for testing)
// ---------------------------------------------------------------------------

/**
 * Derive matched/missing keywords by comparing candidate skills vs job description.
 */
export function deriveKeywords(
  resumeSkills: AtsSkillGroup[],
  jobDescription: string,
): { matched: string[]; missing: string[] } {
  // Step 1: Flatten all candidate skills into a normalized set
  const candidateSkills = new Set<string>();
  for (const group of resumeSkills) {
    if (!group?.items) continue;
    for (const item of group.items) {
      if (item && typeof item === 'string') {
        candidateSkills.add(item.toLowerCase().trim());
      }
    }
  }

  // Step 2: Extract keyword tokens from job description
  const techKeywordPattern =
    /\b([a-záàâãéèêíïóôõúüç#+.\-/]{2,}(?:\s+[a-záàâãéèêíïóôõúüç#+.\-/]+){0,2})\b/gi;
  const jobTokens: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = techKeywordPattern.exec(jobDescription)) !== null) {
    const token = match[1].toLowerCase().trim();
    if (token.length >= 2 && !STOPWORDS.has(token)) {
      jobTokens.push(token);
    }
  }
  const uniqueJobTokens = [...new Set(jobTokens)];

  // Step 3: Classify as matched or missing
  const matched: string[] = [];
  const missing: string[] = [];

  for (const token of uniqueJobTokens) {
    const hasSkill =
      candidateSkills.has(token) ||
      [...candidateSkills].some(
        (skill) => skill.includes(token) || token.includes(skill),
      );

    if (hasSkill) {
      matched.push(token);
    } else {
      if (isTechKeyword(token)) {
        missing.push(token);
      }
    }
  }

  return { matched, missing };
}

/**
 * Determine if a token looks like a tech/skill keyword worth showing as "missing".
 */
export function isTechKeyword(token: string): boolean {
  const lower = token.toLowerCase().trim();

  // Direct match against known tech keywords
  if (TECH_KEYWORD_INDICATORS.has(lower)) return true;

  // Contains special characters common in tech (C#, C++, .NET, Node.js)
  if (/[#+.]/.test(lower)) return true;

  // Ends with common tech suffixes
  if (/(?:js|ts|db|ml|ai|io|ux|ui)$/i.test(lower)) return true;


  return false;
}

/**
 * Extract job title from job description text.
 */
export function extractJobTitle(jobDescription: string): string | null {
  if (!jobDescription || jobDescription.trim().length === 0) return null;

  const lines = jobDescription
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Strategy 1: Look for "Vaga:", "Cargo:", "Posição:" prefix
  const prefixPatterns = [
    /^(?:vaga|cargo|posi[çc][aã]o|t[ií]tulo|job\s*title)\s*[:–-]\s*(.+)/i,
  ];
  for (const line of lines.slice(0, 5)) {
    for (const pattern of prefixPatterns) {
      const prefixMatch = line.match(pattern);
      if (prefixMatch?.[1]) {
        return prefixMatch[1].trim().slice(0, 80);
      }
    }
  }

  // Strategy 2: First line if short enough (likely a title)
  if (lines[0] && lines[0].length <= 80 && lines[0].length >= 3) {
    // Heuristic: first line is a title if it doesn't look like a sentence
    if (!lines[0].match(/[.!?]$/) && lines[0].split(' ').length <= 10) {
      return lines[0];
    }
  }

  return null;
}
