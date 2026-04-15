import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';
import { S3Service } from '../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../../core/candidate-profiles/candidate-profiles.service';
import { ResumeEntity } from '../../../core/resumes/entities/resume.entity';
import { ResumesService } from '../../../core/resumes/resumes.service';
import { GotenbergPdfService } from './gotenberg-pdf.service';
import { TemplateRendererService } from './template-renderer.service';
import {
  GeneratedResumePdfResult,
  ResumeCertification,
  ResumeData,
  ResumeEducation,
  ResumeExperience,
  ResumeLanguage,
  ResumeProject,
  ResumeProjectLink,
  ResumeSkillGroup,
  ResumeTargetLanguage,
  type ResumeTemplateId,
  pdfLabelsForLanguage,
} from '../types/pdf-renderer.types';

@Injectable()
export class PdfRendererService {
  private readonly logger = new Logger(PdfRendererService.name);

  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly rendererService: TemplateRendererService,
    private readonly gotenbergPdfService: GotenbergPdfService,
    private readonly s3Service: S3Service,
  ) { }

  async generateFromResume(
    resumeId: string,
    userId: string,
    templateId: ResumeTemplateId = 'harvard',
    expiresInSeconds?: number,
  ): Promise<GeneratedResumePdfResult> {
    const resume = await this.resumesService.findOne(resumeId);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Perfil de candidato não encontrado.');
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para gerar o PDF deste currículo.');
    }

    this.ensureTemplateAllowedForPlan(templateId, resume.plan);
    const resumeData = this.mapResumeData(resume);
    const rawHtml = this.rendererService.render(resumeData, templateId);
    const html = resume.hasApplinSeal
      ? this.injectApplinDemoSeal(rawHtml)
      : rawHtml;
    const pdfBuffer = await this.gotenbergPdfService.generatePdfFromHtml(
      html,
      resume.candidateId,
    );

    const key = `resumes/generated/${resume.candidateId}/${resume.id}.pdf`;
    const upload = await this.s3Service.uploadBufferWithKey(
      pdfBuffer,
      key,
      'application/pdf',
    );

    await this.resumesService.attachGeneratedPdf(resume.id, upload.key);
    const downloadUrl = await this.s3Service.getPresignedDownloadUrl(
      upload.key,
      expiresInSeconds,
    );

    return {
      resumeId: resume.id,
      downloadUrl,
    };
  }

  async generatePngFromResume(
    resumeId: string,
    userId: string,
    templateId: ResumeTemplateId = 'harvard',
    expiresInSeconds?: number,
  ): Promise<GeneratedResumePdfResult> {
    const resume = await this.resumesService.findOne(resumeId);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Perfil de candidato não encontrado.');
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para gerar o PNG deste currículo.');
    }

    this.ensureTemplateAllowedForPlan(templateId, resume.plan);
    const resumeData = this.mapResumeData(resume);
    const rawHtml = this.rendererService.render(resumeData, templateId);
    const html = resume.hasApplinSeal
      ? this.injectApplinDemoSeal(rawHtml)
      : rawHtml;
    const pngBuffer = await this.gotenbergPdfService.generatePngFromHtml(
      html,
      resume.candidateId,
    );

    const key = `resumes/generated/${resume.candidateId}/${resume.id}.png`;
    const upload = await this.s3Service.uploadBufferWithKey(
      pngBuffer,
      key,
      'image/png',
    );

    const downloadUrl = await this.s3Service.getPresignedDownloadUrl(
      upload.key,
      expiresInSeconds,
    );

    return {
      resumeId: resume.id,
      downloadUrl,
    };
  }

  private mapResumeData(resume: ResumeEntity): ResumeData {
    const data = normalizeAtsResumeData(
      resume.data as Record<string, unknown>,
    );
    const linkedinUrl =
      this.readString(data, 'linkedin_url') || this.readString(data, 'linkedin');
    const githubUrl =
      this.readString(data, 'github_url') || this.readString(data, 'github');
    const websiteUrl =
      this.readString(data, 'website_url') || this.readString(data, 'portfolio');
    const phoneDisplay =
      this.readString(data, 'phone_display') || this.readString(data, 'phone');
    const labelLang = this.resolveLabelLanguage(data, resume.targetLanguage);
    return {
      name: this.readString(data, 'name'),
      title: this.readString(data, 'title'),
      email: this.readString(data, 'email'),
      phone_e164: this.readString(data, 'phone_e164'),
      phone_display: phoneDisplay,
      location: this.readString(data, 'location'),
      linkedin_url: linkedinUrl,
      github_url: githubUrl,
      website_url: websiteUrl,
      summary: this.readString(data, 'summary'),
      skills: this.readSkills(data),
      projects: this.readProjects(data),
      experience: this.readExperience(data),
      education: this.readEducation(data),
      languages: this.readLanguages(data),
      certifications: this.readCertifications(data),
      template_key: this.readString(data, 'template_key') || 'harvard',
      lang: labelLang,
      htmlLang: labelLang,
      pdfLabels: pdfLabelsForLanguage(labelLang),
    };
  }

  private ensureTemplateAllowedForPlan(
    templateId: ResumeTemplateId,
    plan: ResumeEntity['plan'],
  ): void {
    if (plan === 'FREE' && templateId !== 'minimalist') {
      throw new BadRequestException(
        "Currículos FREE só podem ser renderizados com o template 'minimalist'.",
      );
    }

    if (
      plan === 'PREMIUM' &&
      !['harvard', 'linkedin', 'modern', 'professional'].includes(templateId)
    ) {
      throw new BadRequestException(
        "Currículos PREMIUM aceitam apenas templates 'harvard', 'linkedin', 'modern' e 'professional'.",
      );
    }
  }

  private injectApplinDemoSeal(html: string): string {
    const sealStyles = `
<style id="applin-demo-seal-style">
  .applin-demo-seal {
    position: fixed;
    bottom: 16px;
    right: 16px;
    z-index: 9999;
    border: 1px solid #b91c1c;
    color: #b91c1c;
    background: rgba(255, 255, 255, 0.92);
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }
</style>`;
    const sealHtml =
      '<div class="applin-demo-seal">Applin Selo de Demonstracao</div>';

    const withStyles = html.includes('</head>')
      ? html.replace('</head>', `${sealStyles}\n</head>`)
      : `${sealStyles}\n${html}`;

    return withStyles.includes('</body>')
      ? withStyles.replace('</body>', `${sealHtml}\n</body>`)
      : `${withStyles}\n${sealHtml}`;
  }

  private resolveLabelLanguage(
    data: Record<string, unknown>,
    targetLanguage: ResumeEntity['targetLanguage'],
  ): ResumeTargetLanguage {
    const fromDoc = this.readString(data, 'lang');
    if (fromDoc === 'pt' || fromDoc === 'en' || fromDoc === 'es') {
      return fromDoc;
    }
    if (targetLanguage === 'pt' || targetLanguage === 'en' || targetLanguage === 'es') {
      return targetLanguage;
    }
    return 'pt';
  }

  private readSkills(data: Record<string, unknown>): ResumeSkillGroup[] {
    const entries = this.readArray(data, 'skills');
    return entries.map((entry) => this.normalizeSkillEntry(entry));
  }

  private normalizeSkillEntry(entry: unknown): ResumeSkillGroup {
    if (typeof entry === 'string') {
      return this.skillGroupFromString(entry);
    }

    const objectEntry = this.readObjectValue(entry, 'skills[]');
    return {
      group: this.readString(objectEntry, 'group'),
      items: this.readStringArray(objectEntry, 'items'),
    };
  }

  private skillGroupFromString(line: string): ResumeSkillGroup {
    const trimmed = line.trim();
    if (!trimmed) {
      return { group: 'Skills', items: [] };
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      return { group: 'Skills', items: [trimmed] };
    }

    const group = trimmed.slice(0, colonIdx).trim() || 'Skills';
    const rest = trimmed.slice(colonIdx + 1).trim();
    const items = rest
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return { group, items };
  }

  private readStackStrings(entry: Record<string, unknown>): string[] {
    const raw = entry['stack'];
    if (Array.isArray(raw)) {
      return raw
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw
        .split(/[,;|]/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    const technologies = this.readArray(entry, 'technologies');
    return technologies
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  private readProjects(data: Record<string, unknown>): ResumeProject[] {
    const entries = this.readArray(data, 'projects');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'projects[]');
      const stack = this.readStackStrings(objectEntry);

      let bullets = this.readStringArray(objectEntry, 'bullets');
      if (bullets.length === 0) {
        const description = objectEntry['description'];
        if (typeof description === 'string' && description.trim().length > 0) {
          bullets = [description.trim()];
        }
      }

      return {
        title: this.readString(objectEntry, 'title'),
        stack,
        bullets,
        links: this.readLinks(objectEntry),
      };
    });
  }

  private readLinks(project: Record<string, unknown>): ResumeProjectLink[] {
    const entries = this.readArray(project, 'links');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'links[]');
      return {
        label: this.readString(objectEntry, 'label'),
        url: this.readString(objectEntry, 'url'),
      };
    });
  }

  private readExperience(data: Record<string, unknown>): ResumeExperience[] {
    const entries = this.readArray(data, 'experience');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'experience[]');
      const role =
        this.readString(objectEntry, 'role') ||
        this.readString(objectEntry, 'title');
      const company = this.readString(objectEntry, 'company');
      const location = this.readString(objectEntry, 'location');
      let startDate =
        this.readString(objectEntry, 'start_date') ||
        this.readString(objectEntry, 'startDate');
      let endDate =
        this.readString(objectEntry, 'end_date') ||
        this.readString(objectEntry, 'endDate');

      let bullets = this.readStringArray(objectEntry, 'bullets');
      if (bullets.length === 0) {
        const description = objectEntry['description'];
        if (Array.isArray(description)) {
          bullets = description
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter((item) => item.length > 0);
        } else if (typeof description === 'string' && description.trim().length > 0) {
          bullets = [description.trim()];
        }
      }

      let date = this.readString(objectEntry, 'date');
      if (!date) {
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      } else if (!startDate && !endDate) {
        const split = this.splitDateRange(date);
        startDate = split.start;
        endDate = split.end;
      }

      return {
        role,
        company,
        date,
        location,
        startDate,
        endDate,
        bullets,
      };
    });
  }

  private readEducation(data: Record<string, unknown>): ResumeEducation[] {
    const entries = this.readArray(data, 'education');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'education[]');
      const title =
        this.readString(objectEntry, 'degree') ||
        this.readString(objectEntry, 'title');
      const institution = this.readString(objectEntry, 'institution');
      const subtitle = this.readString(objectEntry, 'subtitle');
      const location = this.readString(objectEntry, 'location');
      let startDate =
        this.readString(objectEntry, 'start_date') ||
        this.readString(objectEntry, 'startDate');
      let endDate =
        this.readString(objectEntry, 'end_date') ||
        this.readString(objectEntry, 'endDate');

      let date = this.readString(objectEntry, 'date');
      if (!date) {
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      } else if (!startDate && !endDate) {
        const split = this.splitDateRange(date);
        startDate = split.start;
        endDate = split.end;
      }

      return {
        title,
        institution,
        subtitle,
        description: this.readString(objectEntry, 'description'),
        date,
        location,
        startDate,
        endDate,
      };
    });
  }

  private readCertifications(data: Record<string, unknown>): ResumeCertification[] {
    const entries = this.readArray(data, 'certifications');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'certifications[]');
      return {
        name: this.readString(objectEntry, 'name'),
        issuer: this.readString(objectEntry, 'issuer'),
        date: this.readString(objectEntry, 'date'),
      };
    });
  }

  private splitDateRange(date: string): { start: string; end: string } {
    const trimmed = date.trim();
    if (!trimmed) {
      return { start: '', end: '' };
    }
    const separators = [' — ', ' - ', ' – ', '–', '—'];
    for (const sep of separators) {
      const idx = trimmed.indexOf(sep);
      if (idx !== -1) {
        return {
          start: trimmed.slice(0, idx).trim(),
          end: trimmed.slice(idx + sep.length).trim(),
        };
      }
    }
    return { start: trimmed, end: '' };
  }

  private readLanguages(data: Record<string, unknown>): ResumeLanguage[] {
    const entries = this.readArray(data, 'languages');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'languages[]');
      return {
        name: this.readString(objectEntry, 'name'),
        level: this.readString(objectEntry, 'level'),
        note: this.readString(objectEntry, 'note'),
      };
    });
  }

  private readString(
    source: Record<string, unknown>,
    key: string,
    fallback = '',
  ): string {
    const value = source[key];
    return typeof value === 'string' ? value : fallback;
  }

  private readArray(source: Record<string, unknown>, key: string): unknown[] {
    const value = source[key];
    return Array.isArray(value) ? value : [];
  }

  private readStringArray(
    source: Record<string, unknown>,
    key: string,
  ): string[] {
    const value = source[key];
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .map((item) => (typeof item === 'string' ? item : ''))
      .filter((item) => item.length > 0);
  }

  private readObjectValue(value: unknown, fieldName: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      this.logger.warn(
        JSON.stringify({
          field: fieldName,
          reason: 'expected_object_for_resume_section',
        }),
      );
      return {};
    }

    return value as Record<string, unknown>;
  }
}
