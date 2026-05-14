'use client';

import type { ReactElement } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface TemplatePickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTemplate: string;
  onSelect: (template: string) => void;
}

const TEMPLATES = [
  {
    id: 'harvard',
    name: 'Harvard',
    description: 'Clássico e formal. Ideal para áreas corporativas.',
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Limpo e direto. Foco total no conteúdo.',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Estruturado com sidebar e seções bem definidas.',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    description: 'Inspirado no perfil LinkedIn. Header com destaque.',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Design contemporâneo com sidebar colorida.',
  },
] as const;

/** Realistic mini-preview with actual text content simulating each template */
function HarvardPreview() {
  return (
    <div className="flex h-full flex-col px-2 py-1.5 font-serif">
      <p className="text-center text-[6px] font-bold text-slate-800">João Silva</p>
      <p className="text-center text-[4px] text-slate-500">Desenvolvedor Full Stack</p>
      <p className="mt-0.5 text-center text-[3px] text-slate-400">joao@email.com • (11) 99999</p>
      <div className="mt-1 border-t border-slate-300" />
      <p className="mt-1 text-[4px] font-bold uppercase tracking-wider text-slate-700">Experiência</p>
      <p className="text-[3.5px] font-semibold text-slate-600">Dev Senior • Empresa X</p>
      <p className="text-[3px] text-slate-400">• Desenvolveu APIs REST com Node.js</p>
      <p className="text-[3px] text-slate-400">• Liderou equipe de 5 devs</p>
      <div className="mt-1 border-t border-slate-200" />
      <p className="mt-0.5 text-[4px] font-bold uppercase tracking-wider text-slate-700">Formação</p>
      <p className="text-[3.5px] text-slate-600">Ciência da Computação • USP</p>
    </div>
  );
}

function MinimalistPreview() {
  return (
    <div className="flex h-full flex-col px-2 py-1.5">
      <p className="text-[6px] font-light text-slate-800">João Silva</p>
      <p className="text-[3.5px] text-slate-400">Full Stack Developer • joao@email.com</p>
      <div className="mt-1.5 space-y-1">
        <div>
          <p className="text-[3.5px] font-medium uppercase tracking-widest text-slate-500">Experiência</p>
          <p className="mt-0.5 text-[3px] text-slate-600">Dev Senior — Empresa X (2022–atual)</p>
          <p className="text-[3px] text-slate-400">APIs REST, React, PostgreSQL</p>
        </div>
        <div>
          <p className="text-[3.5px] font-medium uppercase tracking-widest text-slate-500">Formação</p>
          <p className="mt-0.5 text-[3px] text-slate-600">Ciência da Computação — USP</p>
        </div>
        <div>
          <p className="text-[3.5px] font-medium uppercase tracking-widest text-slate-500">Skills</p>
          <p className="mt-0.5 text-[3px] text-slate-400">TypeScript, React, Node.js, AWS</p>
        </div>
      </div>
    </div>
  );
}

function ProfessionalPreview() {
  return (
    <div className="flex h-full gap-1">
      <div className="w-[35%] bg-slate-700 p-1.5">
        <p className="text-[4.5px] font-bold text-white">João Silva</p>
        <p className="text-[3px] text-slate-300">joao@email.com</p>
        <p className="text-[3px] text-slate-300">(11) 99999-0000</p>
        <p className="mt-1 text-[3px] font-bold uppercase text-slate-200">Skills</p>
        <p className="text-[2.5px] text-slate-300">TypeScript</p>
        <p className="text-[2.5px] text-slate-300">React</p>
        <p className="text-[2.5px] text-slate-300">Node.js</p>
        <p className="text-[2.5px] text-slate-300">PostgreSQL</p>
      </div>
      <div className="flex-1 p-1.5">
        <p className="text-[4px] font-bold text-slate-700">Experiência</p>
        <p className="text-[3px] font-medium text-slate-600">Dev Senior • Empresa X</p>
        <p className="text-[2.5px] text-slate-400">• APIs REST com Node.js</p>
        <p className="text-[2.5px] text-slate-400">• Liderou equipe de 5</p>
        <p className="mt-1 text-[4px] font-bold text-slate-700">Formação</p>
        <p className="text-[3px] text-slate-600">CC • USP • 2020</p>
      </div>
    </div>
  );
}

function LinkedinPreview() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 bg-slate-100 p-1.5">
        <div className="h-4 w-4 rounded-full bg-slate-300" />
        <div>
          <p className="text-[5px] font-bold text-slate-800">João Silva</p>
          <p className="text-[3px] text-slate-500">Desenvolvedor Full Stack</p>
        </div>
      </div>
      <div className="flex-1 space-y-1 p-1.5">
        <div>
          <p className="text-[3.5px] font-bold text-slate-600">Sobre</p>
          <p className="text-[2.5px] text-slate-400">Dev com 5+ anos de experiência em...</p>
        </div>
        <div>
          <p className="text-[3.5px] font-bold text-slate-600">Experiência</p>
          <p className="text-[3px] text-slate-500">Dev Senior • Empresa X</p>
          <p className="text-[2.5px] text-slate-400">2022 – presente</p>
        </div>
        <div>
          <p className="text-[3.5px] font-bold text-slate-600">Formação</p>
          <p className="text-[3px] text-slate-500">CC • USP</p>
        </div>
      </div>
    </div>
  );
}

function ModernPreview() {
  return (
    <div className="flex h-full gap-1">
      <div className="w-[35%] bg-emerald-700 p-1.5">
        <p className="text-[4.5px] font-bold text-white">João Silva</p>
        <p className="text-[3px] text-emerald-200">Full Stack Dev</p>
        <div className="mt-1.5">
          <p className="text-[3px] font-bold uppercase text-emerald-100">Contato</p>
          <p className="text-[2.5px] text-emerald-200">joao@email.com</p>
          <p className="text-[2.5px] text-emerald-200">(11) 99999</p>
        </div>
        <div className="mt-1">
          <p className="text-[3px] font-bold uppercase text-emerald-100">Skills</p>
          <p className="text-[2.5px] text-emerald-200">React • Node • AWS</p>
        </div>
      </div>
      <div className="flex-1 p-1.5">
        <p className="text-[4px] font-bold text-slate-700">Experiência</p>
        <p className="text-[3px] font-medium text-slate-600">Dev Senior</p>
        <p className="text-[2.5px] text-slate-500">Empresa X • 2022–atual</p>
        <p className="text-[2.5px] text-slate-400">• APIs REST, microserviços</p>
        <p className="mt-1 text-[4px] font-bold text-slate-700">Formação</p>
        <p className="text-[3px] text-slate-600">CC • USP • 2020</p>
      </div>
    </div>
  );
}

const PREVIEW_COMPONENTS: Record<string, () => ReactElement> = {
  harvard: HarvardPreview,
  minimalist: MinimalistPreview,
  professional: ProfessionalPreview,
  linkedin: LinkedinPreview,
  modern: ModernPreview,
};

export function TemplatePickerModal({
  open,
  onOpenChange,
  selectedTemplate,
  onSelect,
}: TemplatePickerModalProps) {
  const selectedData = TEMPLATES.find((t) => t.id === selectedTemplate) ?? TEMPLATES[0];
  const SelectedPreview = PREVIEW_COMPONENTS[selectedData.id];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        className="w-[calc(100%-2rem)] max-w-2xl rounded-xl border-border bg-elevated p-0 shadow-2xl"
      >
        <div className="px-6 pt-6 pb-2">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-semibold tracking-tight">
              Escolha o modelo
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Selecione o layout do seu currículo. Você pode trocar depois na tela de edição.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="grid grid-cols-1 gap-6 px-6 pb-6 sm:grid-cols-[1fr_1fr]">
          {/* Left: Template list */}
          <div className="space-y-2">
            {TEMPLATES.map((template) => {
              const isSelected = selectedTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onSelect(template.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all',
                    isSelected
                      ? 'border-brand bg-brand/5 ring-1 ring-brand/20'
                      : 'border-border hover:border-brand/30 hover:bg-white/[0.02]'
                  )}
                >
                  {/* Mini thumbnail */}
                  <div className="h-14 w-10 shrink-0 overflow-hidden rounded border border-slate-200/50 bg-white">
                    {PREVIEW_COMPONENTS[template.id] && (() => {
                      const Preview = PREVIEW_COMPONENTS[template.id];
                      return <Preview />;
                    })()}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <p className={cn(
                      'text-sm font-semibold',
                      isSelected ? 'text-brand' : 'text-foreground'
                    )}>
                      {template.name}
                    </p>
                    <p className="text-[11px] leading-tight text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Large preview */}
          <div className="flex flex-col items-center justify-center">
            <div className="aspect-[210/297] w-full max-w-[240px] overflow-hidden rounded-lg border border-slate-200/50 bg-white shadow-lg">
              {SelectedPreview && <SelectedPreview />}
            </div>
            <p className="mt-3 text-center text-xs font-medium text-muted-foreground">
              {selectedData.name}
            </p>
          </div>
        </div>

        {/* Confirm button */}
        <div className="border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-10 w-full rounded-md bg-brand text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand/90"
          >
            Confirmar modelo
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
