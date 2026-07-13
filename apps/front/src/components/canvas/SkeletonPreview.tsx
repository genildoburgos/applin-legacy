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

      {/* Título do preview */}
      <p className="text-sm font-semibold text-foreground/80 text-center">
        Como vai ficar
      </p>

      {/* Card preview — estilo "browser mockup" */}
      <div className="relative w-full rounded-2xl border border-border bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">

        {/* Barra superior mockup */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border/60 bg-muted/30">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
          <div className="flex-1 flex justify-center">
            <div className="px-4 py-0.5 rounded-md bg-muted/50 text-[9px] text-muted-foreground font-mono">
              applin.com.br/curriculo
            </div>
          </div>
        </div>

        {/* Conteúdo do preview */}
        <div className="px-6 py-6 flex flex-col gap-4 min-h-[260px]">

          {hasLiveData ? (
            <>
              {/* Header com dados reais extraídos */}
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

              {/* Experiências */}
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

              {/* Skills */}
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
            </>
          ) : hasResume && fileName ? (
            /* Estado intermediário — arquivo recebido */
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <FileText size={20} className="text-muted-foreground/40" />
              <p className="text-sm font-medium text-foreground">{fileName}</p>
              <p className="text-[11px] text-muted-foreground/60">
                Preencha a vaga e gere para ver o resultado.
              </p>
            </div>
          ) : (
            /* Skeleton Harvard visual — estado vazio */
            <div className="flex flex-col gap-4 pointer-events-none select-none">
              {/* Header skeleton */}
              <div className="flex flex-col items-center gap-2 w-full border-b border-muted-foreground/8 pb-3">
                <div className="w-40 h-4 rounded bg-muted-foreground/10 animate-pulse" />
                <div className="flex gap-3">
                  <div className="w-20 h-2.5 rounded bg-muted-foreground/8 animate-pulse" />
                  <div className="w-24 h-2.5 rounded bg-muted-foreground/8 animate-pulse" />
                </div>
              </div>

              {/* Resumo skeleton */}
              <div className="space-y-2">
                <div className="w-16 h-2.5 rounded bg-muted-foreground/12 animate-pulse" />
                <div className="w-full h-2 rounded bg-muted-foreground/6 animate-pulse" />
                <div className="w-[90%] h-2 rounded bg-muted-foreground/6 animate-pulse" />
                <div className="w-[75%] h-2 rounded bg-muted-foreground/6 animate-pulse" />
              </div>

              {/* Experiência skeleton */}
              <div className="space-y-2">
                <div className="w-24 h-2.5 rounded bg-muted-foreground/12 animate-pulse" />
                <div className="flex justify-between">
                  <div className="w-36 h-2.5 rounded bg-muted-foreground/10 animate-pulse" />
                  <div className="w-16 h-2 rounded bg-muted-foreground/6 animate-pulse" />
                </div>
                <div className="w-28 h-2 rounded bg-muted-foreground/8 animate-pulse" />
                <div className="pl-3 space-y-1.5">
                  <div className="w-[88%] h-1.5 rounded bg-muted-foreground/5 animate-pulse" />
                  <div className="w-[80%] h-1.5 rounded bg-muted-foreground/5 animate-pulse" />
                </div>
                <div className="flex justify-between pt-1">
                  <div className="w-32 h-2.5 rounded bg-muted-foreground/10 animate-pulse" />
                  <div className="w-14 h-2 rounded bg-muted-foreground/6 animate-pulse" />
                </div>
                <div className="w-24 h-2 rounded bg-muted-foreground/8 animate-pulse" />
                <div className="pl-3 space-y-1.5">
                  <div className="w-[85%] h-1.5 rounded bg-muted-foreground/5 animate-pulse" />
                  <div className="w-[72%] h-1.5 rounded bg-muted-foreground/5 animate-pulse" />
                </div>
              </div>

              {/* Skills skeleton */}
              <div className="space-y-2">
                <div className="w-20 h-2.5 rounded bg-muted-foreground/12 animate-pulse" />
                <div className="flex gap-2">
                  <div className="w-14 h-3.5 rounded-full bg-muted-foreground/6 animate-pulse" />
                  <div className="w-18 h-3.5 rounded-full bg-muted-foreground/6 animate-pulse" />
                  <div className="w-12 h-3.5 rounded-full bg-muted-foreground/6 animate-pulse" />
                  <div className="w-16 h-3.5 rounded-full bg-muted-foreground/6 animate-pulse" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status dentro do card — bottom bar */}
        {(hasResume || jobDescription.length > 20) && (
          <div className="flex items-center justify-center gap-4 px-4 py-2.5 border-t border-border/60 bg-muted/20 text-[10px] text-muted-foreground">
            {hasResume && (
              <span className="flex items-center gap-1.5">
                <FileText size={10} className="text-brand" />
                {fileName ? fileName : 'Currículo recebido'}
              </span>
            )}
            {jobDescription.length > 20 && (
              <span className="flex items-center gap-1.5">
                <Target size={10} className="text-brand" />
                Vaga detectada
              </span>
            )}
          </div>
        )}
      </div>

      {/* Palavras-chave — tom brand/amarelo minimalista */}
      {extractedKeywords.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 text-center">
            Palavras-chave da vaga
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
