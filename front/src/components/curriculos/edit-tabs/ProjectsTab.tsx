'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ProjectEntry, ResumeFormData } from '@/types/resume';
import { emptyProject } from '@/lib/resumeDefaults';
import { Plus, Trash2, ChevronDown, ChevronUp, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';

interface ProjectsTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function ProjectsTab({ data, onChange }: ProjectsTabProps) {
  const projects = data.projects || [];
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const addProject = () => {
    const newList = [emptyProject(), ...projects];
    onChange({ projects: newList });
    setExpandedIndex(0);
  };

  const removeProject = (index: number) => {
    const newList = projects.filter((_, i) => i !== index);
    onChange({ projects: newList });
  };

  const updateProject = (index: number, updates: Partial<ProjectEntry>) => {
    const newList = projects.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ projects: newList });
  };

  return (
    <div className="grid gap-6 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Projetos</h3>
        <Button onClick={addProject} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Projeto
        </Button>
      </div>

      <div className="space-y-4">
        {projects.map((proj, index) => (
          <div key={index} className="rounded-lg border border-border bg-card overflow-hidden">
            <div 
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex flex-col">
                <span className="font-bold text-foreground">{proj.title || 'Novo Projeto'}</span>
                <span className="text-xs text-muted-foreground">{proj.stack.join(' • ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeProject(index);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                {expandedIndex === index ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>

            {expandedIndex === index && (
              <div className="p-4 border-t border-border grid gap-4 animate-in fade-in slide-in-from-top-2">
                <div className="grid gap-2">
                  <Label>Título do Projeto</Label>
                  <Input 
                    value={proj.title} 
                    onChange={(e) => updateProject(index, { title: e.target.value })}
                    placeholder="Ex: App de Gestão Financeira"
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Tecnologias (Stack - separadas por vírgula)</Label>
                  <Input 
                    value={proj.stack.join(', ')} 
                    onChange={(e) => updateProject(index, { stack: e.target.value.split(',').map(s => s.trim()) })}
                    placeholder="Ex: Next.js, Prisma, PostgreSQL"
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Descrição / Realizações (Bullets)</Label>
                  <Textarea 
                    value={proj.bullets.join('\n')} 
                    onChange={(e) => updateProject(index, { bullets: e.target.value.split('\n') })}
                    placeholder="• Desenvolvi o backend em Node.js...\n• Integrei com Stripe API..."
                    className="min-h-24"
                  />
                </div>

                <div className="grid gap-2">
                  <Label className="flex items-center gap-2">
                    <LinkIcon className="h-3 w-3" /> Links (Rótulo e URL - Ex: GitHub: github.com/...)
                  </Label>
                  <Input 
                    value={proj.links.map(l => `${l.label}: ${l.url}`).join('; ')} 
                    onChange={(e) => {
                      const links = e.target.value.split(';').map(linkStr => {
                        const [label, ...urlParts] = linkStr.split(':');
                        return { label: label?.trim() || '', url: urlParts.join(':').trim() };
                      }).filter(l => l.label && l.url);
                      updateProject(index, { links });
                    }}
                    placeholder="Ex: GitHub: github.com/user/repo; Live: project.com"
                  />
                </div>
              </div>
            )}
          </div>
        ))}

        {projects.length === 0 && (
          <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhum projeto adicionado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
