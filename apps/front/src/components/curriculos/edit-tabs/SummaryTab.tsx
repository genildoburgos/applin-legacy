import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ResumeFormData } from '@/types/resume';
import { DiffViewer } from '@/components/shared/DiffViewer';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';
import { hasChanged } from '@/lib/diff';

interface SummaryTabProps {
  data: ResumeFormData;
  baseData?: Record<string, unknown>;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function SummaryTab({ data, baseData, onChange }: SummaryTabProps) {
  const [showDiff, setShowDiff] = useState(false);
  const originalSummary =
    typeof baseData?.summary === 'string' ? baseData.summary : '';
  const currentSummary = data.summary || '';
  const isChanged = hasChanged(originalSummary, currentSummary);

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="summary" className="text-sm font-bold">Resumo Profissional</Label>
          
          {isChanged && originalSummary && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDiff(!showDiff)}
              className="h-8 gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand hover:bg-brand/10"
            >
              {showDiff ? (
                <>
                  <EyeOff size={14} />
                  Ocultar alterações IA
                </>
              ) : (
                <>
                  <Eye size={14} />
                  Ver o que a IA mudou
                </>
              )}
            </Button>
          )}
        </div>

        {showDiff && isChanged && originalSummary ? (
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Alterações realizadas pela IA</p>
            <DiffViewer 
              oldValue={originalSummary} 
              newValue={currentSummary} 
              className="bg-surface/50"
            />
          </div>
        ) : (
          <>
            <Textarea
              id="summary"
              value={currentSummary}
              onChange={(e) => onChange({ summary: e.target.value })}
              placeholder="Escreva um breve resumo de sua carreira e principais conquistas..."
              className="min-h-[300px] resize-y border-border/60 bg-surface/30 focus:bg-surface"
            />
            <p className="text-xs text-muted-foreground/70">
              Dica: Destaque suas competências principais e anos de experiência.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
