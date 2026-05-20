'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ExperienceEntry, ResumeFormData } from '@/types/resume';
import { emptyExperience } from '@/lib/resumeDefaults';
import { Plus, Trash2, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { DiffViewer } from '@/components/shared/DiffViewer';
import { hasChanged } from '@/lib/diff';

interface ExperienceTabProps {
  data: ResumeFormData;
  baseData?: Record<string, unknown>;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

interface BaseExperienceEntry {
  company?: string;
  role?: string;
  bullets?: string[];
}

export default function ExperienceTab({ data, baseData, onChange }: ExperienceTabProps) {
  const experiences = data.experience || [];
  const baseExperiences = (Array.isArray(baseData?.experience)
    ? baseData?.experience
    : []) as BaseExperienceEntry[];
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [showDiffIndex, setShowDiffIndex] = useState<number | null>(null);

  const addExperience = () => {
    const newList = [emptyExperience(), ...experiences];
    onChange({ experience: newList });
    setExpandedIndex(0);
  };

  const removeExperience = (index: number) => {
    const newList = experiences.filter((_, i) => i !== index);
    onChange({ experience: newList });
  };

  const updateExperience = (index: number, updates: Partial<ExperienceEntry>) => {
    const newList = experiences.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ experience: newList });
  };

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Experiência Profissional</h3>
        <Button onClick={addExperience} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar
        </Button>
      </div>

      <div className="space-y-4">
        {experiences.map((exp, index) => {
          // Try to find matching experience in base data for diff
          const baseExp = baseExperiences.find((be) =>
            be.company?.toLowerCase() === exp.company?.toLowerCase() || 
            be.role?.toLowerCase() === exp.role?.toLowerCase()
          ) || baseExperiences[index];

          const originalBullets = baseExp?.bullets?.join('\n') || '';
          const currentBullets = exp.bullets?.join('\n') || '';
          const isChanged = hasChanged(originalBullets, currentBullets);
          const isDiffing = showDiffIndex === index;

          return (
            <div key={index} className="rounded-lg border border-border bg-card overflow-hidden">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              >
                <div className="flex flex-col">
                  <span className="font-bold text-foreground">{exp.role || 'Nova Experiência'}</span>
                  <span className="text-sm text-muted-foreground">{exp.company || 'Empresa'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeExperience(index);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {expandedIndex === index ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </div>

              {expandedIndex === index && (
                <div className="p-4 border-t border-border grid gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Cargo / Função</Label>
                      <Input 
                        value={exp.role} 
                        onChange={(e) => updateExperience(index, { role: e.target.value })}
                        placeholder="Ex: Software Engineer"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Empresa</Label>
                      <Input 
                        value={exp.company} 
                        onChange={(e) => updateExperience(index, { company: e.target.value })}
                        placeholder="Ex: Google"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label>Localização</Label>
                      <Input 
                        value={exp.location} 
                        onChange={(e) => updateExperience(index, { location: e.target.value })}
                        placeholder="Ex: Remoto / São Paulo, SP"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Início</Label>
                      <Input 
                        value={exp.start_date} 
                        onChange={(e) => updateExperience(index, { start_date: e.target.value })}
                        placeholder="Ex: Jan 2020"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Fim</Label>
                      <Input 
                        value={exp.end_date} 
                        onChange={(e) => updateExperience(index, { end_date: e.target.value })}
                        placeholder="Ex: Atualmente / Dez 2023"
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label>Principais Realizações (Bullets)</Label>
                      {isChanged && originalBullets && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowDiffIndex(isDiffing ? null : index)}
                          className="h-7 gap-1.5 text-[9px] font-bold uppercase tracking-wider text-brand hover:bg-brand/10"
                        >
                          {isDiffing ? (
                            <><EyeOff size={12} /> Ocultar alterações</>
                          ) : (
                            <><Eye size={12} /> Ver o que a IA mudou</>
                          )}
                        </Button>
                      )}
                    </div>
                    
                    {isDiffing && isChanged && originalBullets ? (
                      <div className="space-y-2">
                        <DiffViewer 
                          oldValue={originalBullets} 
                          newValue={currentBullets} 
                          className="bg-surface/50"
                        />
                      </div>
                    ) : (
                      <>
                        <Textarea 
                          value={exp.bullets.join('\n')} 
                          onChange={(e) => updateExperience(index, { bullets: e.target.value.split('\n') })}
                          placeholder="• Implementei microserviços...\n• Reduzi latência em 30%..."
                          className="min-h-32"
                        />
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
                          Uma frase por linha (serão convertidas em tópicos)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {experiences.length === 0 && (
          <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhuma experiência adicionada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
