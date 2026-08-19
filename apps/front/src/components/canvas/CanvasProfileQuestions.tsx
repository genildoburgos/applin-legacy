'use client';

import { useMemo, useState } from 'react';
import { BriefcaseBusiness, Search, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROFESSION_GUIDANCE, type CanvasExperienceType, type CanvasSituation } from '@/features/canvas/domain';

interface CanvasProfileQuestionsProps {
  step: 'profession' | 'situation' | 'experience';
  profession: string;
  situation: CanvasSituation | null;
  experienceType: CanvasExperienceType | null;
  onProfessionChange: (value: string) => void;
  onSituationChange: (value: CanvasSituation) => void;
  onExperienceChange: (value: CanvasExperienceType) => void;
  onProfessionSelected?: (profession: string, selectionSource: 'shortcut' | 'search') => void;
  onAutoAdvance?: () => void;
}

const OPTION_CLASS = 'flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-border/70 bg-surface/30 p-3 text-left transition-all hover:border-brand/50 hover:bg-brand/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 cursor-pointer';
const PROFESSION_SHORTCUTS = ['Serviços gerais', 'Vendedor(a)', 'Auxiliar de produção', 'Motorista', 'Eletricista', 'Auxiliar administrativo', 'Atendente'] as const;
const SITUATION_OPTIONS: Array<[CanvasSituation, string, string]> = [
  ['working_change', 'Estou trabalhando e quero mudar', '/images/canva/status_working_change.png'],
  ['unemployed', 'Estou sem trabalho', '/images/canva/status_unemployed.png'],
  ['returning', 'Quero voltar ao mercado', '/images/canva/status_returning_market.png'],
  ['first_job', 'Estou procurando meu primeiro emprego', '/images/canva/status_first_job.png'],
  ['career_change', 'Estou mudando de profissão', '/images/canva/status_career_transition.png'],
];
const EXPERIENCE_OPTIONS: Array<[CanvasExperienceType, string, string]> = [
  ['formal', 'Com carteira assinada', '/images/canva/experience_clt_formal.png'],
  ['self_employed', 'Por conta própria', '/images/canva/experience_self_employed.png'],
  ['odd_jobs', 'Fazendo bicos/serviços', '/images/canva/experience_gig_work.png'],
  ['mixed', 'Um pouco de cada', '/images/canva/experience_mixed_background.png'],
  ['new_area', 'Ainda não trabalhei nessa área', '/images/canva/experience_no_experience.png'],
];

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

export default function CanvasProfileQuestions({ step, profession, situation, experienceType, onProfessionChange, onSituationChange, onExperienceChange, onProfessionSelected, onAutoAdvance }: CanvasProfileQuestionsProps) {
  const [search, setSearch] = useState(profession === 'Outro' ? '' : profession);
  const normalizedSearch = normalize(search.trim());
  const professionOptions = useMemo(() => {
    if (!normalizedSearch) return PROFESSION_SHORTCUTS;
    return PROFESSION_GUIDANCE.filter((item) => normalize([item.label, ...item.keywords].join(' ')).includes(normalizedSearch)).map((item) => item.label);
  }, [normalizedSearch]);

  if (step === 'profession') {
    return <div className="space-y-4 animate-in fade-in duration-300">
      <div className="relative max-w-xl mx-auto">
        <label htmlFor="profession-search" className="sr-only">Buscar profissão</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input id="profession-search" autoFocus value={search} onChange={(event) => { setSearch(event.target.value); onProfessionChange(event.target.value); }} placeholder="Buscar profissão" className="h-12 w-full rounded-xl border border-border bg-background pl-11 pr-4 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
      </div>
      <p className="text-xs font-semibold text-muted-foreground text-center">Sugestões</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {professionOptions.map((label) => <button key={label} type="button" data-canvas-interaction className={cn(OPTION_CLASS, profession === label && 'border-brand bg-brand/5 ring-1 ring-brand/30')} onClick={() => { setSearch(label); onProfessionChange(label); onProfessionSelected?.(label, normalizedSearch ? 'search' : 'shortcut'); onAutoAdvance?.(); }}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand"><BriefcaseBusiness className="h-4 w-4" aria-hidden="true" /></span><span className="text-sm font-semibold">{label}</span></button>)}
        {(!normalizedSearch || 'outro'.includes(normalizedSearch)) && <button type="button" data-canvas-interaction className={cn(OPTION_CLASS, profession === 'Outro' && 'border-brand bg-brand/5 ring-1 ring-brand/30')} onClick={() => { setSearch(''); onProfessionChange('Outro'); onProfessionSelected?.('Outro', 'shortcut'); onAutoAdvance?.(); }}><Plus className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span className="text-sm font-semibold">Outro</span></button>}
      </div>
      {normalizedSearch && professionOptions.length === 0 && <p className="text-sm text-muted-foreground text-center">Você pode continuar com o trabalho digitado.</p>}
    </div>;
  }

  const options = step === 'situation' ? SITUATION_OPTIONS : EXPERIENCE_OPTIONS;
  const selected = step === 'situation' ? situation : experienceType;
  return <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 animate-in fade-in duration-300">
    {options.map(([value, label, image]) => (
      <button
        key={value}
        type="button"
        data-canvas-interaction
        aria-pressed={selected === value}
        className={cn(OPTION_CLASS, selected === value && 'border-brand bg-brand/5 ring-1 ring-brand/30')}
        onClick={() => {
          if (step === 'situation') {
            onSituationChange(value as CanvasSituation);
          } else {
            onExperienceChange(value as CanvasExperienceType);
          }
          onAutoAdvance?.();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="h-11 w-11 shrink-0 object-contain" aria-hidden="true" />
        <span className="text-sm font-semibold leading-snug">{label}</span>
      </button>
    ))}
  </div>;
}
