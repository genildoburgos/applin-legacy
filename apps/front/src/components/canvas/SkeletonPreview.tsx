'use client';

import { Target, Mail, Phone, Briefcase, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo, useState, useCallback } from 'react';
import PdfPagePreview from './PdfPagePreview';

interface SkeletonPreviewProps {
  jobDescription?: string;
  hasResume?: boolean;
  rawText?: string;
  fileName?: string | null;
  file?: File | null;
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
  file = null,
}: SkeletonPreviewProps) {
  const [prevFile, setPrevFile] = useState<File | null>(null);
  const [renderError, setRenderError] = useState(false);

  if (file !== prevFile) {
    setPrevFile(file);
    setRenderError(false);
  }

  const handleRenderError = useCallback(() => {
    setRenderError(true);
  }, []);

  const isPdf = !!(hasResume && !renderError && file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));

  const extractedKeywords = useMemo(() => {
    if (!jobDescription || jobDescription.length < 20) return [];
    const stopWords = new Set(['através', 'também', 'durante', 'quando', 'porque', 'dentro', 'sempre', 'outras', 'outros', 'empresa', 'equipe', 'necessário', 'realizar']);
    const words = jobDescription.match(/\b[a-zA-Zá-úÁ-Ú]{6,}\b/g) || [];
    const unique = Array.from(new Set(words.map(w => w.toLowerCase()))).filter(w => !stopWords.has(w));
    return unique.slice(0, 5).map(w => w.charAt(0).toUpperCase() + w.slice(1));
  }, [jobDescription]);

  const resumeData = useMemo(() => extractResumeData(rawText), [rawText]);
  const hasLiveData = !!resumeData && (!!resumeData.name || !!resumeData.email);

  const headerTitle = useMemo(() => {
    if (file || fileName) return fileName || 'Currículo Recebido';
    if (hasLiveData) return 'Dados do Currículo';
    return 'Pré-visualização';
  }, [file, fileName, hasLiveData]);

  return (
    <div className="hidden lg:flex flex-col w-full">
      {/* Card preview único */}
      <div className="relative w-full rounded-2xl border-2 border-dashed border-brand/35 bg-brand/[0.03] dark:bg-brand/[0.01] shadow-sm overflow-hidden flex flex-col">
        
        {/* Header/Topo: Nome do arquivo ou título */}
        <div className="w-full border-b border-brand/20 px-4 py-3 bg-brand/5 dark:bg-brand/[0.02] flex items-center justify-center">
          <span className="text-xs font-bold text-brand tracking-wide uppercase truncate max-w-[90%]">
            {headerTitle}
          </span>
        </div>

        {/* Body/Meio: Conteúdo do preview */}
        <div className={cn(
          "w-full flex-1 flex flex-col items-center justify-center",
          isPdf ? "p-0" : "px-8 py-10 min-h-[220px]"
        )}>
          {hasLiveData ? (
            /* Modo texto — dados reais extraídos */
            <div className="w-full flex flex-col gap-4">
              <div className="flex flex-col items-center gap-1 w-full border-b border-brand/20 pb-3">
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
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand/80 flex items-center gap-1">
                    <Briefcase size={10} className="text-brand" /> Experiência
                  </p>
                  {resumeData.jobTitles.map((title, i) => (
                    <p key={i} className="text-[11px] text-foreground/80 pl-3 border-l-2 border-brand/40">
                      {title}
                    </p>
                  ))}
                </div>
              )}

              {resumeData.skills.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand/80 flex items-center gap-1">
                    <Target size={10} className="text-brand" /> Competências
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {resumeData.skills.map((skill, i) => (
                      <span key={i} className="text-[9px] px-2 py-0.5 rounded-full bg-brand/10 text-brand font-medium border border-brand/30">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : hasResume ? (
            /* Modo arquivo — PDF recebido ou outro */
            <div className="w-full">
              {isPdf ? (
                <PdfPagePreview file={file!} onError={handleRenderError} />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 text-center py-6">
                  <FileText size={32} className="text-brand/50 animate-pulse" />
                  <span className="text-xs font-semibold text-brand/80">Arquivo carregado</span>
                </div>
              )}
            </div>
          ) : (
            /* Estado vazio */
            <div className="flex flex-col items-center gap-2 text-center py-6">
              <p className="text-sm text-brand/75 dark:text-brand/85 font-semibold">
                Seu currículo otimizado aparecerá aqui.
              </p>
            </div>
          )}
        </div>

        {/* Footer/Rodapé: Palavras-chave */}
        {extractedKeywords.length > 0 && (
          <div className="w-full border-t border-brand/20 px-4 py-3.5 bg-brand/5 dark:bg-brand/[0.02] flex flex-wrap justify-center gap-1.5">
            {extractedKeywords.map((kw, i) => (
              <span
                key={i}
                className="text-[10px] px-2.5 py-1 rounded-full bg-brand/10 text-brand font-semibold border border-brand/35 shadow-sm transition-all hover:bg-brand/20 cursor-default"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
