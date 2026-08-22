'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Download, FileText, LockKeyhole, Mail, MessageSquare, RefreshCw, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { KitMaterial } from '@/hooks/useKitPolling';

const MATERIALS: Record<string, { title: string; icon: typeof FileText }> = {
  OPTIMIZED_RESUME: { title: 'Currículo otimizado', icon: FileText },
  ATS_TEMPLATES: { title: 'Modelos de currículo', icon: FileText },
  PDF: { title: 'Currículo em PDF', icon: FileText },
  DOCX: { title: 'Currículo editável', icon: FileText },
  ADAPTED_RESUME: { title: 'Currículo adaptado à vaga', icon: FileText },
  COMPATIBILITY_REPORT: { title: 'Relatório de compatibilidade', icon: BarChart3 },
  COVER_LETTER: { title: 'Carta de apresentação', icon: Mail },
  INTERVIEW_QUESTIONS: { title: 'Roteiro de entrevista', icon: MessageSquare },
  SUGGESTED_ANSWERS: { title: 'Respostas sugeridas', icon: MessageSquare },
  OBJECTIONS: { title: 'Pontos de atenção', icon: MessageSquare },
  WHATSAPP_MESSAGE: { title: 'Mensagem para WhatsApp', icon: MessageSquare },
  EMAIL_TEXT: { title: 'E-mail para recrutador', icon: Mail },
  PERSONAL_PITCH_30S: { title: 'Apresentação de 30 segundos', icon: MessageSquare },
  PERSONAL_PITCH_60S: { title: 'Apresentação de 60 segundos', icon: MessageSquare },
};

interface Props {
  kitId: string;
  materialType: string;
  material: KitMaterial;
  locked?: boolean;
  onRetry?: () => void;
}

export function KitMaterialCard({ kitId, materialType, material, locked, onRetry }: Props) {
  const config = MATERIALS[materialType] ?? { title: 'Material do seu kit', icon: FileText };
  const Icon = config.icon;
  const download = async (preview = false) => {
    const { data } = await api.get<{ url: string }>(`/kits/${kitId}/materials/${materialType}/download`, { params: preview ? { preview: '1' } : undefined });
    window.open(data.url, '_blank', 'noopener,noreferrer');
  };
  const status = locked ? 'LOCKED' : material.status;
  return (
    <motion.article layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-40 flex-col justify-between rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><Icon className="h-5 w-5" /></span>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {status === 'COMPLETED' ? 'Pronto' : status === 'PROCESSING' ? 'Gerando' : status === 'FAILED' ? 'Atenção' : status === 'LOCKED' ? 'Bloqueado' : 'Aguardando'}
        </span>
      </div>
      <div className="mt-4"><h3 className="text-sm font-bold text-foreground">{config.title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{status === 'LOCKED' ? 'Disponível em um plano superior.' : status === 'PROCESSING' ? 'Estamos preparando este material.' : status === 'FAILED' ? (material.error || 'Não foi possível gerar este material.') : status === 'PENDING' ? 'Aguardando o início da geração.' : 'Acesse quando quiser, sem prazo para expirar.'}</p></div>
      <AnimatePresence mode="wait">
        {status === 'COMPLETED' && <motion.div key="download" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex gap-2"><button type="button" onClick={() => void download(true)} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border px-2 text-xs font-bold">Ver prévia</button><button type="button" onClick={() => void download()} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-foreground px-2 text-xs font-bold text-background"><Download className="h-4 w-4" />Baixar</button></motion.div>}
        {status === 'PROCESSING' && <div key="processing" className="mt-4 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-brand"><Loader2 className="h-4 w-4 animate-spin" />Atualizando automaticamente</div>}
        {status === 'FAILED' && <button key="retry" type="button" onClick={onRetry} className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border px-3 text-xs font-bold"><RefreshCw className="h-4 w-4" />Tentar gerar novamente</button>}
        {status === 'LOCKED' && <div key="locked" className="mt-4 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-muted-foreground"><LockKeyhole className="h-4 w-4" />Faça upgrade para acessar</div>}
      </AnimatePresence>
    </motion.article>
  );
}
