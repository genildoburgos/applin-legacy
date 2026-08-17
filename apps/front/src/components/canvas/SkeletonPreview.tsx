'use client';

import { Target, Mail, Phone, Briefcase, FileText, CheckCircle2 } from 'lucide-react';
import { useMemo, useState, useCallback, useEffect } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import PdfPagePreview from './PdfPagePreview';

interface SkeletonPreviewProps {
  jobDescription?: string;
  hasResume?: boolean;
  rawText?: string;
  file?: File | null;
  fileName?: string | null;
  className?: string;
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
  file = null,
  className,
}: SkeletonPreviewProps) {
  const { t } = useSafeTranslation();
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRenderError(false);
  }, [file]);

  const handleRenderError = useCallback(() => {
    setRenderError(true);
  }, []);

  const isPdf = !!(hasResume && !renderError && file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));

  const extractedKeywords = useMemo(() => {
    if (!jobDescription || jobDescription.length < 20) return [];
    const stopWords = new Set(['através', 'também', 'durante', 'quando', 'porque', 'dentro', 'sempre', 'outras', 'outros', 'empresa', 'equipe', 'necessário', 'realizar']);
    const words = jobDescription.match(/\b[a-zA-Zá-úÁ-Ú]{6,}\b/g) || [];
    const unique = Array.from(new Set(words.map(w => w.toLowerCase()))).filter(w => !stopWords.has(w));
    return unique.slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1));
  }, [jobDescription]);

  const resumeData = useMemo(() => extractResumeData(rawText), [rawText]);
  const hasLiveData = !!resumeData && (!!resumeData.name || !!resumeData.email);

  return (
    <div className={className || "flex flex-col w-full"}>
      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-2 text-center" suppressHydrationWarning>
        {t('skeleton.currentResumePreview')}
      </div>
      {/* Card preview único */}
      <div className="relative w-full rounded-2xl overflow-hidden flex flex-col">

        {/* Body/Meio: Conteúdo do preview */}
        <div className="w-full flex-1 flex items-center justify-center">
          {hasLiveData && resumeData ? (
            <div className="w-full max-w-[280px] aspect-[1/1.414] rounded-sm bg-white dark:bg-zinc-50 shadow-md border border-border/50 overflow-hidden flex flex-col px-5 py-5">
              <div className="flex flex-col items-center gap-1 w-full border-b border-slate-200 pb-2.5">
                <p className="text-xs font-bold text-slate-900 tracking-tight">
                  {resumeData.name}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 text-[9px] text-slate-500">
                  {resumeData.email && (
                    <span className="flex items-center gap-0.5">
                      <Mail size={8} className="text-slate-400" /> {resumeData.email}
                    </span>
                  )}
                  {resumeData.phone && (
                    <span className="flex items-center gap-0.5">
                      <Phone size={8} className="text-slate-400" /> {resumeData.phone}
                    </span>
                  )}
                </div>
              </div>

              {resumeData.jobTitles.length > 0 && (
                <div className="mt-3 space-y-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1" suppressHydrationWarning>
                    <Briefcase size={9} className="text-slate-400" /> {t('skeleton.experience')}
                  </p>
                  {resumeData.jobTitles.map((title, i) => (
                    <p key={i} className="text-[10px] text-slate-700 pl-2.5 border-l-2 border-slate-200">
                      {title}
                    </p>
                  ))}
                </div>
              )}

              {resumeData.skills.length > 0 && (
                <div className="mt-3 space-y-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1" suppressHydrationWarning>
                    <Target size={9} className="text-slate-400" /> {t('skeleton.skills')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {resumeData.skills.map((skill, i) => (
                      <span key={i} className="text-[8px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : hasResume ? (
            /* Modo arquivo — PDF recebido ou outro */
            isPdf ? (
              <PdfPagePreview file={file!} onError={handleRenderError} />
            ) : (
              <div className="w-full max-w-[280px] aspect-[1/1.414] rounded-sm bg-white dark:bg-zinc-50 shadow-md border border-border/50 flex flex-col items-center justify-center gap-3">
                <FileText size={28} className="text-slate-300 animate-pulse" />
                <span className="text-[10px] font-semibold text-slate-400" suppressHydrationWarning>{t('skeleton.fileLoaded')}</span>
              </div>
            )
          ) : (
            /* Estado vazio — Painel de Valor */
            <div className="w-full max-w-[280px] aspect-[1/1.414] rounded-xl bg-gradient-to-b from-surface via-background to-surface shadow-md border border-border/60 flex flex-col items-start justify-center p-5 text-left gap-3">
              <p className="text-xs font-bold text-foreground border-b border-border/50 pb-2 w-full" suppressHydrationWarning>
                {t('skeleton.valueTitle', { defaultValue: 'Sua análise será gerada em poucos passos' })}
              </p>
              <ul className="space-y-2.5 text-[11px] text-muted-foreground font-medium">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span suppressHydrationWarning>{t('skeleton.benefit1', { defaultValue: 'Nota de compatibilidade com a vaga' })}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span suppressHydrationWarning>{t('skeleton.benefit2', { defaultValue: 'Palavras-chave encontradas e ausentes' })}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span suppressHydrationWarning>{t('skeleton.benefit3', { defaultValue: 'Nova versão do currículo para revisar' })}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span suppressHydrationWarning>{t('skeleton.benefit4', { defaultValue: 'Preview gratuito antes de decidir pela compra' })}</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer/Rodapé: Palavras-chave */}
        {extractedKeywords.length > 0 && (
          <div className="w-full pt-4 pb-1 flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold text-muted-foreground" suppressHydrationWarning>
              {t('skeleton.keywordsLegend')}
            </span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {extractedKeywords.map((kw, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2.5 py-1 rounded-full bg-muted text-foreground font-semibold border border-border shadow-sm transition-all hover:bg-muted/80 cursor-default"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
