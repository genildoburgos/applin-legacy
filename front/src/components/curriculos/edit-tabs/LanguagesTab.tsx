'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LanguageEntry, ResumeFormData } from '@/types/resume';
import { emptyLanguage } from '@/lib/resumeDefaults';
import { Plus, Trash2 } from 'lucide-react';

interface LanguagesTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function LanguagesTab({ data, onChange }: LanguagesTabProps) {
  const languages = data.languages || [];

  const addLanguage = () => {
    const newList = [...languages, emptyLanguage()];
    onChange({ languages: newList });
  };

  const removeLanguage = (index: number) => {
    const newList = languages.filter((_, i) => i !== index);
    onChange({ languages: newList });
  };

  const updateLanguage = (index: number, updates: Partial<LanguageEntry>) => {
    const newList = languages.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ languages: newList });
  };

  return (
    <div className="grid gap-6 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Idiomas</h3>
        <Button onClick={addLanguage} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Idioma
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {languages.map((lang, index) => (
          <div key={index} className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <Input
                value={lang.name}
                onChange={(e) => updateLanguage(index, { name: e.target.value })}
                placeholder="Ex: Inglês, Espanhol..."
                className="font-bold border-none bg-transparent p-0 text-foreground focus-visible:ring-0 placeholder:text-muted-foreground"
              />
              <Button
                size="icon"
                variant="ghost"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => removeLanguage(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Nível</Label>
                <Input
                  value={lang.level}
                  onChange={(e) => updateLanguage(index, { level: e.target.value })}
                  placeholder="Ex: Fluente, Avançado..."
                />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Nota (Opcional)</Label>
                <Input
                  value={lang.note}
                  onChange={(e) => updateLanguage(index, { note: e.target.value })}
                  placeholder="Ex: TOEFL iBT 110"
                />
              </div>
            </div>
          </div>
        ))}

        {languages.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhum idioma adicionado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
