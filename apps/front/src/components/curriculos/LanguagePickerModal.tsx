'use client';

import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { FlagIcon } from '@/components/ui/FlagIcon';

type Language = 'pt' | 'en' | 'es';

interface LanguageOption {
  id: Language;
  label: string;
  flag: string;
  descKey: string;
}

const LANGUAGES: LanguageOption[] = [
  { id: 'pt', label: 'Português', flag: 'BR', descKey: 'canvas.langDescPt' },
  { id: 'en', label: 'English', flag: 'US', descKey: 'canvas.langDescEn' },
  { id: 'es', label: 'Español', flag: 'ES', descKey: 'canvas.langDescEs' },
];

interface LanguagePickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLanguage: Language;
  onSelect: (language: Language) => void;
}

export function LanguagePickerModal({
  open,
  onOpenChange,
  selectedLanguage,
  onSelect,
}: LanguagePickerModalProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm border-border bg-elevated p-6 shadow-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Globe className="h-5 w-5 text-brand" />
            {t('canvas.languageModalTitle')}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t('canvas.languageModalDesc')}
          </p>
        </DialogHeader>

        <div className="mt-4 space-y-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => {
                onSelect(lang.id);
                onOpenChange(false);
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-all',
                selectedLanguage === lang.id
                  ? 'border-brand bg-brand/5 shadow-sm'
                  : 'border-border bg-white/[0.02] hover:border-muted-foreground/40 hover:bg-white/[0.05]'
              )}
            >
              <FlagIcon country={lang.flag as 'BR' | 'US' | 'ES'} className="h-5 w-7 rounded-sm shadow-sm border border-border/20 shrink-0" />
              <div className="flex-1">
                <p className={cn(
                  'text-sm font-semibold',
                  selectedLanguage === lang.id ? 'text-brand' : 'text-foreground'
                )}>
                  {lang.label}
                </p>
                <p className="text-xs text-muted-foreground">{t(lang.descKey)}</p>
              </div>
              {selectedLanguage === lang.id && (
                <div className="h-2 w-2 rounded-full bg-brand" />
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function getLanguageLabel(lang: Language): string {
  return LANGUAGES.find((l) => l.id === lang)?.label ?? 'Português';
}

export function getLanguageFlag(lang: Language): string {
  return LANGUAGES.find((l) => l.id === lang)?.flag ?? 'BR';
}
