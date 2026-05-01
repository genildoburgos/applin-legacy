'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ResumeFormData } from '@/types/resume';
import PersonalTab from './edit-tabs/PersonalTab';
import SummaryTab from './edit-tabs/SummaryTab';
import ExperienceTab from './edit-tabs/ExperienceTab';
import EducationTab from './edit-tabs/EducationTab';
import SkillsTab from './edit-tabs/SkillsTab';
import ProjectsTab from './edit-tabs/ProjectsTab';
import LanguagesTab from './edit-tabs/LanguagesTab';
import CertificationsTab from './edit-tabs/CertificationsTab';
import { User, FileText, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, Save, X, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Record<string, unknown>;
  onSave: (data: Record<string, unknown>) => void;
}

type TabType = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'languages' | 'certifications';

const TABS: { id: TabType; label: string; icon: LucideIcon }[] = [
  { id: 'personal', label: 'Pessoal', icon: User },
  { id: 'summary', label: 'Resumo', icon: FileText },
  { id: 'experience', label: 'Experiência', icon: Briefcase },
  { id: 'education', label: 'Formação', icon: GraduationCap },
  { id: 'skills', label: 'Competências', icon: Code },
  { id: 'projects', label: 'Projetos', icon: FolderGit2 },
  { id: 'languages', label: 'Idiomas', icon: Languages },
  { id: 'certifications', label: 'Certificações', icon: Award },
];

export default function EditResumeModal({
  isOpen,
  onClose,
  initialData,
  onSave,
}: EditResumeModalProps) {
  const [formData, setFormData] = useState<ResumeFormData>(initialData as unknown as ResumeFormData);
  const [activeTab, setActiveTab] = useState<TabType>('personal');

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setFormData(initialData as unknown as ResumeFormData);
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen, initialData]);

  const handleUpdate = (updates: Partial<ResumeFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleSave = () => {
    onSave(formData as unknown as Record<string, unknown>);
    onClose();
  };

  const handleDismissAttempt = () => {
    const confirmed = window.confirm('Deseja sair do editor sem salvar as alterações?');
    if (confirmed) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleDismissAttempt()}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] w-[95vw] max-h-[90vh] flex-col overflow-hidden border-border bg-background p-0 sm:max-w-[95vw] md:max-w-[1200px]"
        onInteractOutside={(event) => {
          event.preventDefault();
          handleDismissAttempt();
        }}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          handleDismissAttempt();
        }}
      >
        <DialogHeader className="border-b border-border bg-muted/20 px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <DialogTitle className="text-xl font-bold uppercase tracking-tight flex items-center gap-2">
              <div className="h-8 w-1 bg-brand rounded-full" />
              Editor de Currículo
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose} className="flex items-center gap-2">
                <X className="h-4 w-4" />
                Cancelar
              </Button>
              <Button size="sm" onClick={handleSave} className="bg-brand text-brand-foreground hover:opacity-90 flex items-center gap-2">
                <Save className="h-4 w-4" />
                Salvar e Fechar
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-64 shrink-0 overflow-y-auto border-r border-border bg-muted/10 px-4 py-5">
            <div className="flex flex-col gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-all",
                    isActive
                      ? "bg-brand/10 text-brand ring-1 ring-brand/20 shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-brand" : "text-muted-foreground")} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-w-0 flex-1 overflow-y-auto bg-background">
            <div className="mx-auto w-full max-w-4xl px-7 py-8">
              {activeTab === 'personal' && <PersonalTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'summary' && <SummaryTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'experience' && <ExperienceTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'education' && <EducationTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'skills' && <SkillsTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'projects' && <ProjectsTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'languages' && <LanguagesTab data={formData} onChange={handleUpdate} />}
              {activeTab === 'certifications' && <CertificationsTab data={formData} onChange={handleUpdate} />}
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 mt-auto flex items-center justify-end gap-3 rounded-none border-t border-border bg-muted/20 px-6 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground sm:mr-auto text-left">
            Suas alterações serão refletidas no preview ao salvar.
          </p>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <Button variant="ghost" size="sm" onClick={onClose} className="w-full sm:w-auto">
              Cancelar
            </Button>
            <Button variant="brand" size="sm" onClick={handleSave} className="w-full sm:w-auto">
              Confirmar Edição
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
