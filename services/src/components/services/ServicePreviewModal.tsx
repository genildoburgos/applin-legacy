'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ServicePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectServices?: () => void;
}

type TabType = 'templates' | 'report';

const TEMPLATE_PREVIEWS = [
  {
    id: 'harvard',
    name: 'Harvard (Clássico ATS)',
    tag: 'Mais aceito no mercado',
    description: 'Design tradicional de coluna única, máximo aproveitamento de margens e hierarquia semântica perfeita para robôs ATS.',
    image: '/images/templates/harvard-large.webp',
  },
  {
    id: 'minimalist',
    name: 'Minimalista',
    tag: 'Limpo e Objetivo',
    description: 'Foco total em legibilidade, espaçamentos elegantes e destaques estratégicos para cargos corporativos.',
    image: '/images/templates/minimalist-large.webp',
  },
  {
    id: 'professional',
    name: 'Profissional',
    tag: 'Corporativo & Executivo',
    description: 'Estrutura refinada para profissionais com ampla bagagem ou cargos de especialista/liderança.',
    image: '/images/templates/professional-large.webp',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn-Friendly',
    tag: 'Moderno & Direto',
    description: 'Organização otimizada para alinhar com perfis do LinkedIn e termos chave de recrutadores.',
    image: '/images/templates/linkedin-large.webp',
  },
  {
    id: 'modern',
    name: 'Moderno',
    tag: 'Destaque Visual',
    description: 'Toque de cor contemporâneo e divisores sutis sem comprometer a leitura pelos softwares de triagem.',
    image: '/images/templates/modern-large.webp',
  },
];

export function ServicePreviewModal({
  open,
  onOpenChange,
  onSelectServices,
}: ServicePreviewModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('templates');
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);

  const currentTemplate = TEMPLATE_PREVIEWS[selectedTemplateIndex];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="pr-6">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <Sparkles className="h-5 w-5 text-brand" /> Exemplo do Material que Você Receberá
          </DialogTitle>
          <DialogDescription>
            Veja como fica seu currículo otimizado e o relatório de compatibilidade com a vaga enviado diretamente para seu e-mail.
          </DialogDescription>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex rounded-xl border border-border/80 bg-muted/40 p-1 text-xs sm:text-sm font-semibold">
          <button
            type="button"
            className={`flex-1 rounded-lg py-2.5 transition ${
              activeTab === 'templates'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab('templates')}
          >
            Modelos de Currículo (PDF + Word)
          </button>
          <button
            type="button"
            className={`flex-1 rounded-lg py-2.5 transition ${
              activeTab === 'report'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab('report')}
          >
            Relatório de Compatibilidade ATS
          </button>
        </div>

        {activeTab === 'templates' ? (
          <div className="space-y-4">
            {/* Template Selector Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {TEMPLATE_PREVIEWS.map((tpl, idx) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateIndex(idx)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
                    selectedTemplateIndex === idx
                      ? 'border-brand bg-brand/10 text-brand'
                      : 'border-border/60 bg-card text-muted-foreground hover:border-border'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            {/* Template Display Box */}
            <div className="grid gap-6 md:grid-cols-12 items-start rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
              <div className="md:col-span-7 flex flex-col items-center">
                <div className="relative aspect-[1/1.41] w-full max-w-sm overflow-hidden rounded-xl border border-border/80 shadow-md">
                  <Image
                    src={currentTemplate.image}
                    alt={`Preview do modelo ${currentTemplate.name}`}
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                </div>
              </div>

              <div className="md:col-span-5 space-y-4">
                <div>
                  <span className="inline-block rounded-md bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand">
                    {currentTemplate.tag}
                  </span>
                  <h3 className="mt-2 text-lg font-bold">{currentTemplate.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    {currentTemplate.description}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">O que está incluído:</p>
                  <ul className="space-y-1.5">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>Arquivo PDF pronto para candidatura</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>Arquivo Word (.DOCX) 100% editável</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>Leitura semântica para Gupy e robôs de RH</span>
                    </li>
                  </ul>
                </div>

                {onSelectServices && (
                  <Button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onSelectServices();
                    }}
                    className="w-full font-bold"
                  >
                    Solicitar com este modelo
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ATS Report Sample */
          <div className="space-y-4">
            <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-border/60 pb-4">
                <div>
                  <h3 className="text-base font-bold">Relatório de Compatibilidade com a Vaga</h3>
                  <p className="text-xs text-muted-foreground">Enviado junto com seus arquivos por e-mail</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-600">89%</span>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Score ATS</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3 space-y-2">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    ✓ Palavras-chave Encontradas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Gestão de Projetos', 'SQL', 'Análise de Dados', 'Comunicação', 'Scrum', 'Inglês Intermediário'].map((term) => (
                      <span key={term} className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                        {term}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-3 space-y-2">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                    ⚡ Recomendações de Impacto
                  </p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Destacar resultados numéricos na seção de conquistas.</li>
                    <li>• Ajustar o título principal para o nome exato da vaga.</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-muted/40 p-4 text-xs space-y-2">
                <p className="font-bold">Como este relatório ajuda você?</p>
                <p className="text-muted-foreground leading-relaxed">
                  Além dos arquivos finais, o relatório mostra exatamente quais requisitos do anúncio foram contemplados e o que dizer durante a entrevista para defender suas experiências com confiança.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Entrega direta e garantida no seu e-mail
          </span>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
