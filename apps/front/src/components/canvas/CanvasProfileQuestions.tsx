'use client';

import { useState } from 'react';
import { Search, BriefcaseBusiness, ArrowUpRight, Clock3, GraduationCap, FileText, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROFESSION_GUIDANCE, type CanvasExperienceType, type CanvasResumeStatus, type CanvasSituation, type ProfessionGuidance } from '@/features/canvas/domain';

interface CanvasProfileQuestionsProps {
  step: 'profession' | 'situation' | 'experience' | 'resume_status' | 'job_status';
  profession: string;
  situation: CanvasSituation | null;
  experienceType: CanvasExperienceType | null;
  resumeStatus: CanvasResumeStatus | null;
  hasJob: boolean | null;
  onProfessionChange: (value: string) => void;
  onSituationChange: (value: CanvasSituation) => void;
  onExperienceChange: (value: CanvasExperienceType) => void;
  onResumeStatusChange: (value: CanvasResumeStatus) => void;
  onJobStatusChange: (value: boolean) => void;
  onSelect: (value?: boolean) => void;
  onProfessionSelected?: (profession: string, selectionSource: 'shortcut' | 'search') => void;
}

const OPTION_CLASS = 'flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-surface/30 p-4 text-left transition-colors hover:border-brand/50 hover:bg-brand/5';
const PROFESSION_SHORTCUTS = [
  'Serviços gerais',
  'Vendedor(a)',
  'Auxiliar de produção',
  'Motorista',
  'Eletricista',
  'Auxiliar administrativo',
  'Atendente',
] as const;
const PROFESSION_SHORTCUT_OPTIONS = PROFESSION_SHORTCUTS
  .map((label) => PROFESSION_GUIDANCE.find((item) => item.label === label))
  .filter((item): item is ProfessionGuidance => Boolean(item));

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
}

function matchesProfessionSearch(item: ProfessionGuidance, query: string): boolean {
  const searchableText = normalizeSearchText([item.label, ...item.keywords].join(' '));
  return searchableText.includes(query);
}

export default function CanvasProfileQuestions({ step, profession, situation, experienceType, resumeStatus, hasJob, onProfessionChange, onSituationChange, onExperienceChange, onResumeStatusChange, onJobStatusChange, onSelect, onProfessionSelected }: CanvasProfileQuestionsProps) {
  const [search, setSearch] = useState('');
  const normalizedSearch = normalizeSearchText(search.trim());
  const searchResults = normalizedSearch
    ? PROFESSION_GUIDANCE.filter((item) => matchesProfessionSearch(item, normalizedSearch))
    : [];

  const selectProfession = (value: string, selectionSource: 'shortcut' | 'search') => {
    onProfessionChange(value);
    onProfessionSelected?.(value, selectionSource);
    onSelect();
  };

  if (step === 'profession') {
    const professionOptions = normalizedSearch ? searchResults : PROFESSION_SHORTCUT_OPTIONS;
    const showOtherOption = !normalizedSearch || normalizeSearchText('Outro').includes(normalizedSearch);

    return <div className="space-y-4 animate-in fade-in duration-300">
      <div className="relative">
        <label htmlFor="profession-search" className="sr-only">Buscar profissão</label>
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input id="profession-search" autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar profissão" className="h-12 w-full rounded-xl border border-border bg-background pl-11 pr-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {professionOptions.map((item) => <button key={item.label} type="button" data-canvas-interaction className={cn(OPTION_CLASS, profession === item.label && 'border-brand bg-brand/5')} onClick={() => selectProfession(item.label, normalizedSearch ? 'search' : 'shortcut')}><BriefcaseBusiness className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">{item.label}</span></button>)}
        {showOtherOption && <button type="button" data-canvas-interaction className={cn(OPTION_CLASS, profession === 'Outro' && 'border-brand bg-brand/5')} onClick={() => selectProfession('Outro', normalizedSearch ? 'search' : 'shortcut')}><Plus className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">Outro</span></button>}
      </div>
      {normalizedSearch && professionOptions.length === 0 && !showOtherOption && <p className="col-span-2 px-1 text-sm text-muted-foreground">Nenhuma profissão encontrada.</p>}
    </div>;
  }

  if (step === 'situation') {
    const options: Array<[CanvasSituation, string, typeof ArrowUpRight]> = [['working_change', 'Estou trabalhando e quero mudar', ArrowUpRight], ['unemployed', 'Estou sem trabalho', Clock3], ['returning', 'Quero voltar ao mercado', ArrowUpRight], ['first_job', 'Estou procurando meu primeiro emprego', GraduationCap]];
    return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-300">{options.map(([value, label, Icon]) => <button key={value} type="button" data-canvas-interaction className={cn(OPTION_CLASS, situation === value && 'border-brand bg-brand/5')} onClick={() => { onSituationChange(value); onSelect(); }}><Icon className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">{label}</span></button>)}</div>;
  }

  if (step === 'experience') {
    const options: Array<[CanvasExperienceType, string]> = [['formal', 'Com carteira assinada'], ['self_employed', 'Por conta própria'], ['odd_jobs', 'Fazendo bicos/serviços'], ['mixed', 'Um pouco de cada'], ['new_area', 'Ainda não trabalhei nessa área']];
    return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-300">{options.map(([value, label]) => <button key={value} type="button" data-canvas-interaction className={cn(OPTION_CLASS, experienceType === value && 'border-brand bg-brand/5')} onClick={() => { onExperienceChange(value); onSelect(); }}><BriefcaseBusiness className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">{label}</span></button>)}</div>;
  }

  const resumeOptions: Array<[CanvasResumeStatus, string]> = [['new', 'Sim, vou enviar'], ['old', 'Tenho um currículo antigo'], ['none', 'Não tenho currículo']];
  if (step === 'resume_status') return <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-300">{resumeOptions.map(([value, label]) => <button key={value} type="button" data-canvas-interaction className={cn(OPTION_CLASS, resumeStatus === value && 'border-brand bg-brand/5')} onClick={() => { onResumeStatusChange(value); if (value !== 'none') onSelect(); }}><FileText className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">{label}</span></button>)}</div>;
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-300">{[[true, 'Sim'], [false, 'Ainda não']].map(([value, label]) => <button key={String(value)} type="button" data-canvas-interaction className={cn(OPTION_CLASS, hasJob === value && 'border-brand bg-brand/5')} onClick={() => { onJobStatusChange(value as boolean); onSelect(value as boolean); }}><BriefcaseBusiness className="h-5 w-5 shrink-0 text-brand" /><span className="text-sm font-semibold">{label}</span></button>)}</div>;
}
