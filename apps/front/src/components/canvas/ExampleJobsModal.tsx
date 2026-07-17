'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Briefcase } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
  const { t, i18n } = useTranslation();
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
        if (!val) setSearch('');
      }}
    >
      <DialogContent className="max-w-sm border-border bg-elevated p-6 shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <DialogHeader className="space-y-2 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Briefcase className="h-5 w-5 text-brand" />
            {t('canvas.exampleJobsTitle', { defaultValue: 'Escolha uma vaga de exemplo' })}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t('canvas.exampleJobsDesc', { defaultValue: 'Selecione para preencher automaticamente o campo de vaga.' })}
          </p>
        </DialogHeader>

        {/* Search */}
        <div className="relative mt-4 shrink-0">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 pointer-events-none" />
          <Input
            type="text"
            placeholder={t('canvas.exampleJobsSearch', { defaultValue: 'Buscar profissão...' })}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-9 pr-4 rounded-xl text-sm"
            autoFocus={!isMobile}
          />
        </div>

        {/* Job List */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-1 -mx-2 px-2">
          {filteredJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground/50 space-y-2">
              <Briefcase className="h-8 w-8 opacity-30" />
              <p className="text-xs">
                {t('canvas.exampleJobsEmpty', { defaultValue: 'Nenhuma profissão encontrada.' })}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => handleSelect(job.description[currentLang])}
                className="flex w-full items-center gap-3 rounded-xl border border-border bg-white/[0.02] p-3 text-left transition-all hover:border-muted-foreground/40 hover:bg-white/[0.05] active:scale-[0.98]"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {job.title[currentLang]}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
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
