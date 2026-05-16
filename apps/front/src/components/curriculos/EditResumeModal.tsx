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
import ResumeEditorTabs from './ResumeEditorTabs';

interface EditResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Record<string, unknown>;
  onSave: (data: Record<string, unknown>) => Promise<void> | void;
  isSaving?: boolean;
  title?: string;
  footerHint?: string;
  cancelLabel?: string;
  saveLabel?: string;
  confirmDiscardMessage?: string;
}

type TabType = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'languages' | 'certifications';

const TABS: { id: TabType; label: string; icon: LucideIcon }[] = [
  { id: 'personal', label: 'Pessoal', icon: User },
  { id: 'summary', label: 'Resumo', icon: FileText },
  { id: 'experience', label: 'Experiencia', icon: Briefcase },
  { id: 'education', label: 'Formacao', icon: GraduationCap },
  { id: 'skills', label: 'Competencias', icon: Code },
  { id: 'projects', label: 'Projetos', icon: FolderGit2 },
  { id: 'languages', label: 'Idiomas', icon: Languages },
  { id: 'certifications', label: 'Certificacoes', icon: Award },
];

export default function EditResumeModal({
  isOpen,
  onClose,
  initialData,
  onSave,
  isSaving = false,
  title = 'Editor de Curriculo',
  footerHint = 'Suas alteracoes serao refletidas no preview ao salvar.',
  cancelLabel = 'Cancelar',
  saveLabel = 'Salvar e Fechar',
  confirmDiscardMessage = 'Deseja sair do editor sem salvar as alteracoes?',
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

  const handleSave = async () => {
    await onSave(formData as unknown as Record<string, unknown>);
    onClose();
  };

  const handleDismissAttempt = () => {
    const confirmed = window.confirm(confirmDiscardMessage);
    if (confirmed) {
      onClose();
    }
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'personal':
        return <PersonalTab data={formData} onChange={handleUpdate} />;
      case 'summary':
        return <SummaryTab data={formData} onChange={handleUpdate} />;
      case 'experience':
        return <ExperienceTab data={formData} onChange={handleUpdate} />;
      case 'education':
        return <EducationTab data={formData} onChange={handleUpdate} />;
      case 'skills':
        return <SkillsTab data={formData} onChange={handleUpdate} />;
      case 'projects':
        return <ProjectsTab data={formData} onChange={handleUpdate} />;
      case 'languages':
        return <LanguagesTab data={formData} onChange={handleUpdate} />;
      case 'certifications':
        return <CertificationsTab data={formData} onChange={handleUpdate} />;
      default:
        return <PersonalTab data={formData} onChange={handleUpdate} />;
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
        <DialogHeader className="border-b border-border bg-background px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <DialogTitle className="text-xl font-bold uppercase tracking-tight flex items-center gap-2">
              <div className="h-8 w-1 bg-brand rounded-full" />
              {title}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose} className="flex items-center gap-2" disabled={isSaving}>
                <X className="h-4 w-4" />
                {cancelLabel}
              </Button>
              <Button size="sm" onClick={() => void handleSave()} className="bg-brand text-brand-foreground hover:opacity-90 flex items-center gap-2" disabled={isSaving}>
                <Save className="h-4 w-4" />
                {isSaving ? 'Salvando...' : saveLabel}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="border-b border-border/70 bg-background px-4 py-3">
            <ResumeEditorTabs
              sections={TABS}
              activeSection={activeTab}
              onSectionChange={setActiveTab}
            />
          </div>

          <div className="min-w-0 flex-1 overflow-y-auto bg-background">
            <div className="mx-auto w-full max-w-4xl px-7 py-8" role="tabpanel">
              {renderActiveTab()}
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 mt-auto flex items-center justify-end gap-3 rounded-none border-t border-border bg-background px-6 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground sm:mr-auto text-left">
            {footerHint}
          </p>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <Button variant="ghost" size="sm" onClick={onClose} className="w-full sm:w-auto" disabled={isSaving}>
              {cancelLabel}
            </Button>
            <Button variant="brand" size="sm" onClick={() => void handleSave()} className="w-full sm:w-auto" disabled={isSaving}>
              {isSaving ? 'Salvando...' : saveLabel}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
