'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Briefcase } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MOCK_JOBS, type SupportedLang } from '@/lib/mockJobs';

interface ExampleJobsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (description: string) => void;
}

export function ExampleJobsModal({
  open,
  onOpenChange,
  onSelect,
}: ExampleJobsModalProps) {
  const { i18n } = useTranslation();
  const langCode = (i18n.language?.substring(0, 2) || 'pt') as SupportedLang;
  const currentLang: SupportedLang = ['pt', 'en', 'es'].includes(langCode)
    ? langCode
    : 'pt';

  const [search, setSearch] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filtra jobs pela busca
  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return MOCK_JOBS;

    return MOCK_JOBS.filter(
      (job) =>
        job.title[currentLang].toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query),
    );
  }, [search, currentLang]);

  const handleSelect = (description: string) => {
    onSelect(description);
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) {
          setSearch('');
        }
      }}
    >
      <DialogContent
        showCloseButton={true}
        className="flex w-[calc(100%-2rem)] max-w-md max-h-[85vh] flex-col rounded-2xl border-border bg-card p-0 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 px-5 pt-5 pb-3 border-b border-border/50 space-y-3">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-brand" />
              {currentLang === 'pt'
                ? 'Escolha uma vaga de exemplo'
                : currentLang === 'es'
                  ? 'Elige una vacante de ejemplo'
                  : 'Choose an example job'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {currentLang === 'pt'
                ? 'Selecione para preencher automaticamente o campo de vaga.'
                : currentLang === 'es'
                  ? 'Selecciona para completar automáticamente el campo de vacante.'
                  : 'Select to auto-fill the job description field.'}
            </DialogDescription>
          </DialogHeader>

          {/* Search */}
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 pointer-events-none" />
            <Input
              type="text"
              placeholder={
                currentLang === 'pt'
                  ? 'Buscar profissão...'
                  : currentLang === 'es'
                    ? 'Buscar profesión...'
                    : 'Search profession...'
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 pl-9 pr-4 rounded-xl text-sm"
              autoFocus={!isMobile}
            />
          </div>
        </div>

        {/* Job List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {filteredJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground/50 space-y-2">
              <Briefcase className="h-8 w-8 opacity-30" />
              <p className="text-xs">
                {currentLang === 'pt'
                  ? 'Nenhuma profissão encontrada.'
                  : currentLang === 'es'
                    ? 'Ninguna profesión encontrada.'
                    : 'No profession found.'}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => handleSelect(job.description[currentLang])}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all hover:bg-brand/5 active:scale-[0.98] group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate group-hover:text-brand transition-colors">
                    {job.title[currentLang]}
                  </p>
                  <p className="text-[11px] text-muted-foreground/60 truncate">
                    {job.company}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
