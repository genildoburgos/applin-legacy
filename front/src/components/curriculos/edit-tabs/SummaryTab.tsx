'use client';

import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ResumeFormData } from '@/types/resume';

interface SummaryTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function SummaryTab({ data, onChange }: SummaryTabProps) {
  return (
    <div className="grid gap-4 p-4">
      <div className="grid gap-2">
        <Label htmlFor="summary">Resumo Profissional</Label>
        <Textarea
          id="summary"
          value={data.summary || ''}
          onChange={(e) => onChange({ summary: e.target.value })}
          placeholder="Escreva um breve resumo de sua carreira e principais conquistas..."
          className="min-h-[300px] resize-y"
        />
        <p className="text-xs text-muted-foreground">
          Dica: Destaque suas competências principais e anos de experiência.
        </p>
      </div>
    </div>
  );
}
