'use client';

import { Target, Mail, Phone, Briefcase, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface SkeletonPreviewProps {
  jobDescription?: string;
  hasResume?: boolean;
  rawText?: string;
  fileName?: string | null;
}

/** Extrai dados básicos do currículo via regex */
function extractResumeData(text: string) {
  if (!text || text.trim().length < 10) return null;

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  const nameLine = lines.find(l => /^[A-ZÀ-Ú][a-zà-ú]+(\s+[A-ZÀ-Ú][a-zà-ú]+){1,5}$/.test(l));
  const name = nameLine || lines[0]?.slice(0, 40) || '';

  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  const email = emailMatch?.[0] || '';

  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s-]?)?\(?\d{2,3}\)?[\s.-]?\d{4,5}[\s.-]?\d{4}/);
  const phone = phoneMatch?.[0] || '';

  const jobTitles: string[] = [];
  const jobRegex = /\b(analista|desenvolvedor|engenheiro|gerente|coordenador|assistente|estagiário|consultor|designer|programador|tech lead|product|manager|developer|engineer|senior|junior|pleno|sênior|líder)\b/i;
  for (const line of lines) {
    if (jobRegex.test(line) && line.length < 80 && line.length > 8) {
      jobTitles.push(line.slice(0, 50));
      if (jobTitles.length >= 2) break;
    }
  }

  const skills: string[] = [];
  const skillSectionIdx = lines.findIndex(l => /^(competências|habilidades|skills|tecnologias|hard skills)/i.test(l));
  if (skillSectionIdx > -1) {
    for (let i = skillSectionIdx + 1; i < Math.min(skillSectionIdx + 5, lines.length); i++) {
      const tokens = lines[i].split(/[,;|•·–-]/).map(s => s.trim()).filter(s => s.length > 2 && s.length < 30);
      skills.push(...tokens);
      if (skills.length >= 6) break;
    }
  }

  return { name, email, phone, jobTitles, skills: skills.slice(0, 6) };
}

export default function SkeletonPreview({
  jobDescription = '',
  hasResume = false,
  rawText = '',
  fileName = null,
}: SkeletonPreviewProps) {
  const extractedKeywords = useMemo(() => {
    if (!jobDescription || jobDescription.length < 20) return [];
    const stopWords = new Set(['através', 'também', 'durante', 'quando', 'porque', 'dentro', 'sempre', 'outras', 'outros', 'empresa', 'equipe', 'necessário', 'realizar']);
    const words = jobDescription.match(/\b[a-zA-Zá-úÁ-Ú]{6,}\b/g) || [];
    const unique = Array.from(new Set(words.map(w => w.toLowerCase()))).filter(w => !stopWords.has(w));
    return unique.slice(0, 5).map(w => w.charAt(0).toUpperCase() + w.slice(1));
  }, [jobDescription]);

  const resumeData = useMemo(() => extractResumeData(rawText), [rawText]);
  const hasLiveData = !!resumeData && (!!resumeData.name || !!resumeData.email);

  return (
    <div className="hidden lg:flex flex-col w-full gap-5">

      {/* Card preview */}
      <div className="relative w-full rounded-2xl border border-border bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">

        {/* Conteúdo */}
        <div className="px-8 py-10 flex flex-col items-center justify-center min-h-[280px]">

          {hasLiveData ? (
            /* Modo texto — dados reais extraídos */
            <div className="w-full flex flex-col gap-4">
              <div className="flex flex-col items-center gap-1 w-full border-b border-muted-foreground/10 pb-3">
                <p className="text-sm font-bold text-foreground tracking-tight">
                  {resumeData.name}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 text-[10px] text-muted-foreground">
                  {resumeData.email && (
                    <span className="flex items-center gap-1">
                      <Mail size={9} className="text-brand" /> {resumeData.email}
                    </span>
                  )}
                  {resumeData.phone && (
                    <span className="flex items-center gap-1">
                      <Phone size={9} className="text-brand" /> {resumeData.phone}
                    </span>
                  )}
                </div>
              </div>

              {resumeData.jobTitles.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                    <Briefcase size={10} /> Experiência
                  </p>
                  {resumeData.jobTitles.map((title, i) => (
                    <p key={i} className="text-[11px] text-foreground/80 pl-3 border-l-2 border-brand/30">
                      {title}
                    </p>
                  ))}
                </div>
              )}

              {resumeData.skills.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                    <Target size={10} /> Competências
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {resumeData.skills.map((skill, i) => (
                      <span key={i} className="text-[9px] px-2 py-0.5 rounded-full bg-brand/10 text-foreground/70 font-medium border border-brand/20">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : hasResume ? (
            /* Modo arquivo — PDF recebido */
            <div className="flex flex-col items-center gap-3 text-center">
              <FileText size={28} className="text-muted-foreground/30" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {fileName || 'Currículo recebido'}
                </p>
                <p className="text-xs text-muted-foreground/60">
                  Será lido e otimizado pela IA ao gerar.
                </p>
              </div>
            </div>
          ) : (
            /* Estado vazio */
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-sm text-muted-foreground/50">
                Seu currículo otimizado aparecerá aqui.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Palavras-chave */}
      {extractedKeywords.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 text-center">
            Algumas palavras-chave da vaga
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {extractedKeywords.map((kw, i) => (
              <span
                key={i}
                className="text-[10px] px-2.5 py-1 rounded-full bg-brand/10 text-foreground/70 font-medium border border-brand/25"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
