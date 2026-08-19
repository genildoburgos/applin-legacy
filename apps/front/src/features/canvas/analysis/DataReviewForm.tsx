'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { CanvasExtractedCvData, CanvasExtractedEducation, CanvasExtractedExperience } from '@/features/canvas/domain';

interface DataReviewFormProps {
  initialData: CanvasExtractedCvData;
  insights?: string[];
  alerts?: string[];
  onContinue: (data: CanvasExtractedCvData) => void;
}

export function DataReviewForm({ initialData, insights = [], alerts = [], onContinue }: DataReviewFormProps) {
  const [data, setData] = useState(initialData);
  const update = (key: 'fullName' | 'city' | 'phone' | 'linkedin', value: string) => setData((current) => ({ ...current, [key]: value }));
  return <div className="space-y-5 animate-in fade-in duration-300">
    <div><h2 className="text-lg font-bold tracking-tight">Revise os dados e insights</h2><p className="mt-1 text-sm text-muted-foreground">Confira o que identificamos e corrija qualquer informação antes de continuar.</p></div>
    <div className="grid gap-3 sm:grid-cols-2"><section className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-950"><h3 className="text-xs font-bold">Pontos identificados</h3><ul className="mt-2 space-y-1 text-xs leading-relaxed">{(insights.length ? insights : ['Informações do currículo foram identificadas.']).map((item) => <li key={item}>• {item}</li>)}</ul></section><section className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950"><h3 className="text-xs font-bold">Campos ausentes ou incompletos</h3><ul className="mt-2 space-y-1 text-xs leading-relaxed">{(alerts.length ? alerts : ['Confira os campos abaixo antes de continuar.']).map((item) => <li key={item}>• {item}</li>)}</ul></section></div>
    <div className="space-y-3"><label className="block text-xs font-bold">Nome completo<Input value={data.fullName} onChange={(event) => update('fullName', event.target.value)} className="mt-1" /></label><label className="block text-xs font-bold">Cidade e estado<Input value={data.city} onChange={(event) => update('city', event.target.value)} className="mt-1" /></label><label className="block text-xs font-bold">Telefone<Input value={data.phone} onChange={(event) => update('phone', event.target.value)} className="mt-1" /></label><label className="block text-xs font-bold">LinkedIn (opcional)<Input value={data.linkedin ?? ''} onChange={(event) => update('linkedin', event.target.value)} className="mt-1" /></label></div>
    <EditableList title="Experiência profissional" entries={data.experiences.map((entry) => ({ ...entry }))} fields={['role', 'company', 'period', 'description']} onChange={(entries) => setData((current) => ({ ...current, experiences: entries.map((entry) => ({ role: entry.role ?? '', company: entry.company ?? '', period: entry.period ?? '', description: entry.description ?? '' })) }))} />
    <EditableList title="Formação" entries={data.education.map((entry) => ({ ...entry }))} fields={['course', 'institution', 'period']} onChange={(entries) => setData((current) => ({ ...current, education: entries.map((entry) => ({ course: entry.course ?? '', institution: entry.institution ?? '', period: entry.period ?? '' })) }))} />
    <SkillsEditor skills={data.skills} onChange={(skills) => setData((current) => ({ ...current, skills }))} />
    <p className="text-xs leading-relaxed text-muted-foreground">As recomendações são orientações para completar o currículo, não uma nota ou garantia de contratação.</p>
    <Button type="button" variant="brand" onClick={() => onContinue(data)} className="min-h-[3.2rem] w-full rounded-xl font-bold uppercase">Salvar revisão</Button>
  </div>;
}

function SkillsEditor({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [newSkill, setNewSkill] = useState('');
  const addSkill = () => {
    const normalized = newSkill.trim();
    if (!normalized || skills.some((skill) => skill.toLowerCase() === normalized.toLowerCase())) return;
    onChange([...skills, normalized]);
    setNewSkill('');
  };

  return <section><h3 className="text-sm font-bold">Habilidades</h3><div className="mt-2 flex flex-wrap gap-2">{skills.map((skill, index) => <span key={`${skill}-${index}`} className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-brand/10 px-3 text-xs font-semibold">{skill}<button type="button" aria-label={`Remover ${skill}`} onClick={() => onChange(skills.filter((_, skillIndex) => skillIndex !== index))}><Trash2 className="h-3 w-3" aria-hidden="true" /></button></span>)}</div><div className="mt-3 flex gap-2"><Input value={newSkill} onChange={(event) => setNewSkill(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addSkill(); } }} placeholder="Adicionar habilidade" className="h-10 text-xs" /><button type="button" onClick={addSkill} className="min-h-10 shrink-0 rounded-xl border border-dashed border-border px-3 text-xs font-semibold text-muted-foreground"><Plus className="mr-1 inline h-3 w-3" />Adicionar</button></div></section>;
}

type EditableEntry = Partial<CanvasExtractedExperience & CanvasExtractedEducation>;
function EditableList({ title, entries, fields, onChange }: { title: string; entries: EditableEntry[]; fields: string[]; onChange: (entries: EditableEntry[]) => void }) {
  const update = (index: number, field: string, value: string) => onChange(entries.map((entry, entryIndex) => entryIndex === index ? { ...entry, [field]: value } : entry));
  const add = () => onChange([...entries, Object.fromEntries(fields.map((field) => [field, '']))]);
  return <section><div className="flex items-center justify-between"><h3 className="text-sm font-bold">{title}</h3><button type="button" onClick={add} className="min-h-[44px] px-2 text-xs font-bold text-brand"><Plus className="mr-1 inline h-4 w-4" />Adicionar</button></div><div className="mt-2 space-y-3">{entries.map((entry, index) => <div key={index} className="rounded-2xl border border-border/60 p-3">{fields.map((field) => field === 'description' ? <label key={field} className="mt-2 block text-[11px] font-semibold capitalize">Descrição<Textarea value={entry.description ?? ''} onChange={(event) => update(index, field, event.target.value)} className="mt-1 min-h-16 text-xs" /></label> : <label key={field} className="mt-2 block text-[11px] font-semibold capitalize">{field === 'role' ? 'Cargo' : field === 'company' ? 'Empresa' : field === 'course' ? 'Curso' : field === 'institution' ? 'Instituição' : 'Período'}<Input value={entry[field as keyof EditableEntry] ?? ''} onChange={(event) => update(index, field, event.target.value)} className="mt-1 h-9 text-xs" /></label>)}<button type="button" onClick={() => onChange(entries.filter((_, entryIndex) => entryIndex !== index))} className="mt-2 min-h-[44px] text-xs font-semibold text-destructive"><Trash2 className="mr-1 inline h-3 w-3" />Remover</button></div>)}</div></section>;
}
