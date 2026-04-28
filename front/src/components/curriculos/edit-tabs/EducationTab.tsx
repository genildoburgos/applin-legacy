'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EducationEntry, ResumeFormData } from '@/types/resume';
import { emptyEducation } from '@/lib/resumeDefaults';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface EducationTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function EducationTab({ data, onChange }: EducationTabProps) {
  const education = data.education || [];
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const addEducation = () => {
    const newList = [emptyEducation(), ...education];
    onChange({ education: newList });
    setExpandedIndex(0);
  };

  const removeEducation = (index: number) => {
    const newList = education.filter((_, i) => i !== index);
    onChange({ education: newList });
  };

  const updateEducation = (index: number, updates: Partial<EducationEntry>) => {
    const newList = education.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ education: newList });
  };

  return (
    <div className="grid gap-6 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Formação Acadêmica</h3>
        <Button onClick={addEducation} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar
        </Button>
      </div>

      <div className="space-y-4">
        {education.map((edu, index) => (
          <div key={index} className="rounded-lg border border-border bg-card overflow-hidden">
            <div 
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex flex-col">
                <span className="font-bold text-foreground">{edu.degree || 'Novo Curso'}</span>
                <span className="text-sm text-muted-foreground">{edu.institution || 'Instituição'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeEducation(index);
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
                    <Label>Grau / Curso</Label>
                    <Input 
                      value={edu.degree} 
                      onChange={(e) => updateEducation(index, { degree: e.target.value })}
                      placeholder="Ex: Bacharelado em Ciência da Computação"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Instituição</Label>
                    <Input 
                      value={edu.institution} 
                      onChange={(e) => updateEducation(index, { institution: e.target.value })}
                      placeholder="Ex: USP - Universidade de São Paulo"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label>Localização</Label>
                    <Input 
                      value={edu.location} 
                      onChange={(e) => updateEducation(index, { location: e.target.value })}
                      placeholder="Ex: São Paulo, SP"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Início</Label>
                    <Input 
                      value={edu.start_date} 
                      onChange={(e) => updateEducation(index, { start_date: e.target.value })}
                      placeholder="Ex: Fev 2016"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Fim</Label>
                    <Input 
                      value={edu.end_date} 
                      onChange={(e) => updateEducation(index, { end_date: e.target.value })}
                      placeholder="Ex: Dez 2020"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Descrição / Atividades (Opcional)</Label>
                  <Textarea 
                    value={edu.description} 
                    onChange={(e) => updateEducation(index, { description: e.target.value })}
                    placeholder="Destaque alguma conquista acadêmica ou projeto relevante..."
                    className="min-h-24"
                  />
                </div>
              </div>
            )}
          </div>
        ))}

        {education.length === 0 && (
          <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhuma formação acadêmica adicionada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
