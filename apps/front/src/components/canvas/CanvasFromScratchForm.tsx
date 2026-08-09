'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { getProfessionGuidance, type CanvasEducationEntry, type CanvasExperienceEntry, type CanvasExperienceType, type CanvasFromScratchData } from '@/features/canvas/domain';

interface CanvasFromScratchFormProps {
  value: CanvasFromScratchData;
  profession: string;
  experienceType: CanvasExperienceType | null;
  onChange: (value: CanvasFromScratchData) => void;
}

const inputClass = 'h-11 rounded-xl border-border bg-background text-sm';

function updateList<T>(items: T[], index: number, value: T): T[] {
  return items.map((item, itemIndex) => (itemIndex === index ? value : item));
}

export default function CanvasFromScratchForm({ value, profession, experienceType, onChange }: CanvasFromScratchFormProps) {
  const [skillInput, setSkillInput] = useState('');
  const guidance = getProfessionGuidance(profession);

  const updatePersonalData = (field: keyof CanvasFromScratchData['personalData'], fieldValue: string) => {
    onChange({ ...value, personalData: { ...value.personalData, [field]: fieldValue } });
  };

  const updateExperience = (index: number, experience: CanvasExperienceEntry) => {
    onChange({ ...value, experiences: updateList(value.experiences, index, experience) });
  };

  const updateEducation = (index: number, education: CanvasEducationEntry) => {
    onChange({ ...value, education: updateList(value.education, index, education) });
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill || value.skills.includes(skill) || value.skills.length >= 30) return;
    onChange({ ...value, skills: [...value.skills, skill] });
    setSkillInput('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <section className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Seus dados básicos</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input className={inputClass} placeholder="Nome completo" value={value.personalData.fullName} onChange={(event) => updatePersonalData('fullName', event.target.value)} />
          <Input className={inputClass} placeholder="Cidade e estado" value={value.personalData.city} onChange={(event) => updatePersonalData('city', event.target.value)} />
          <Input className={inputClass} placeholder="Telefone" value={value.personalData.phone} onChange={(event) => updatePersonalData('phone', event.target.value)} />
          <Input className={inputClass} placeholder="LinkedIn (opcional)" value={value.personalData.linkedin} onChange={(event) => updatePersonalData('linkedin', event.target.value)} />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div><h3 className="text-base font-bold text-foreground">Experiência profissional</h3><p className="text-xs text-muted-foreground">Pode incluir trabalhos autônomos, bicos e serviços.</p></div>
          <Button type="button" variant="outline" size="sm" data-canvas-interaction onClick={() => onChange({ ...value, experiences: [...value.experiences, { role: '', organization: '', period: '', activities: '' }] })}><Plus className="mr-1 h-4 w-4" />Adicionar</Button>
        </div>
        {value.experiences.map((experience, index) => (
          <div key={`experience-${index}`} className="space-y-3 rounded-2xl border border-border/70 bg-surface/30 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input className={inputClass} placeholder="Cargo ou atividade" value={experience.role} onChange={(event) => updateExperience(index, { ...experience, role: event.target.value })} />
              <Input className={inputClass} placeholder="Empresa, cliente ou autônomo" value={experience.organization} onChange={(event) => updateExperience(index, { ...experience, organization: event.target.value })} />
              <Input className={inputClass} placeholder="Período (ex.: 2021–2024)" value={experience.period} onChange={(event) => updateExperience(index, { ...experience, period: event.target.value })} />
            </div>
            <Textarea className="min-h-24 rounded-xl border-border bg-background text-sm" placeholder={guidance?.activityPlaceholder ?? 'Conte as principais atividades e responsabilidades'} value={experience.activities} onChange={(event) => updateExperience(index, { ...experience, activities: event.target.value })} />
            {value.experiences.length > 1 && <button type="button" data-canvas-interaction className="flex items-center gap-1 text-xs font-semibold text-destructive" onClick={() => onChange({ ...value, experiences: value.experiences.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 className="h-3.5 w-3.5" />Remover</button>}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3"><div><h3 className="text-base font-bold text-foreground">Formação</h3><p className="text-xs text-muted-foreground">Inclua escolaridade, cursos ou certificações.</p></div><Button type="button" variant="outline" size="sm" data-canvas-interaction onClick={() => onChange({ ...value, education: [...value.education, { level: '', course: '', institution: '', status: 'completed' }] })}><Plus className="mr-1 h-4 w-4" />Adicionar</Button></div>
        {value.education.map((education, index) => (
          <div key={`education-${index}`} className="grid gap-3 rounded-2xl border border-border/70 bg-surface/30 p-4 sm:grid-cols-2">
            <Input className={inputClass} placeholder="Escolaridade ou curso" value={education.level} onChange={(event) => updateEducation(index, { ...education, level: event.target.value })} />
            <Input className={inputClass} placeholder="Nome do curso (opcional)" value={education.course} onChange={(event) => updateEducation(index, { ...education, course: event.target.value })} />
            <Input className={inputClass} placeholder="Instituição (opcional)" value={education.institution} onChange={(event) => updateEducation(index, { ...education, institution: event.target.value })} />
            <select className={cn(inputClass, 'px-3')} value={education.status} onChange={(event) => updateEducation(index, { ...education, status: event.target.value as CanvasEducationEntry['status'] })}><option value="completed">Concluído</option><option value="in_progress">Em andamento</option></select>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Habilidades</h3>
        {guidance && <div className="flex flex-wrap gap-2">{guidance.suggestedSkills.map((skill) => <button type="button" data-canvas-interaction key={skill} className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors', value.skills.includes(skill) ? 'border-brand bg-brand/10 text-foreground' : 'border-border/70 text-muted-foreground hover:border-brand/50')} onClick={() => onChange({ ...value, skills: value.skills.includes(skill) ? value.skills.filter((item) => item !== skill) : [...value.skills, skill] })}>{skill}</button>)}</div>}
        {experienceType === 'new_area' && <p className="text-xs leading-relaxed text-muted-foreground">Você pode incluir atividades escolares, cursos, cuidados, projetos pessoais ou tarefas que demonstrem suas habilidades.</p>}
        <div className="flex gap-2"><Input className={inputClass} placeholder="Ex.: atendimento ao cliente" value={skillInput} onChange={(event) => setSkillInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addSkill(); } }} /><Button type="button" variant="outline" data-canvas-interaction onClick={addSkill}>Adicionar</Button></div>
        <div className="flex flex-wrap gap-2">{value.skills.map((skill) => <button type="button" data-canvas-interaction key={skill} className="rounded-full border border-brand/30 bg-brand/5 px-3 py-1 text-xs font-semibold text-foreground" onClick={() => onChange({ ...value, skills: value.skills.filter((item) => item !== skill) })}>{skill} ×</button>)}</div>
      </section>
    </div>
  );
}
