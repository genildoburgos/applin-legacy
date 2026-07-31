'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ResumeFormData, SkillGroup } from '@/types/resume';
import { emptySkillGroup } from '@/lib/resumeDefaults';
import { Plus, Trash2 } from 'lucide-react';

interface SkillsTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function SkillsTab({ data, onChange }: SkillsTabProps) {
  const rawSkills = Array.isArray(data.skills) ? data.skills : [];
  const skills: SkillGroup[] = rawSkills.map((skill: unknown) => {
    if (typeof skill === 'string') {
      return { group: '', items: [skill] };
    }
    const skillObj = skill as Record<string, unknown> | null | undefined;
    const itemsRaw = skillObj?.items;
    return {
      group: typeof skillObj?.group === 'string' ? skillObj.group : '',
      items: Array.isArray(itemsRaw)
        ? itemsRaw.filter((item): item is string => typeof item === 'string')
        : [],
    };
  });

  const addGroup = () => {
    const newList = [...skills, emptySkillGroup()];
    onChange({ skills: newList });
  };

  const removeGroup = (index: number) => {
    const newList = skills.filter((_, i) => i !== index);
    onChange({ skills: newList });
  };

  const updateGroup = (index: number, updates: Partial<SkillGroup>) => {
    const newList = skills.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ skills: newList });
  };

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Competências</h3>
        <Button onClick={addGroup} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Grupo
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((skill, index) => (
          <div key={index} className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Input
                value={skill.group}
                onChange={(e) => updateGroup(index, { group: e.target.value })}
                placeholder="Ex: Linguagens, Tecnologias..."
                className="font-bold border-none bg-transparent p-0 text-foreground focus-visible:ring-0 placeholder:text-muted-foreground"
              />
              <Button
                size="icon"
                variant="ghost"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => removeGroup(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Itens (separados por vírgula)</Label>
              <Input
                value={skill.items.join(', ')}
                onChange={(e) => updateGroup(index, { items: e.target.value.split(',').map(i => i.trim()) })}
                placeholder="Ex: JavaScript, TypeScript, React..."
              />
            </div>
          </div>
        ))}

        {skills.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhuma competência adicionada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
