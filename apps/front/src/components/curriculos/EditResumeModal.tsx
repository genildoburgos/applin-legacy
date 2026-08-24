'use client';

import { useState, useEffect } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ResumeFormData } from '@/types/resume';
import BasicInfoTab from './edit-tabs/BasicInfoTab';
import ExperienceTab from './edit-tabs/ExperienceTab';
import EducationTab from './edit-tabs/EducationTab';
import SkillsTab from './edit-tabs/SkillsTab';
import ProjectsTab from './edit-tabs/ProjectsTab';
import LanguagesTab from './edit-tabs/LanguagesTab';
import CertificationsTab from './edit-tabs/CertificationsTab';
import { User, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, Lock, type LucideIcon } from 'lucide-react';
import ResumeEditorTabs from './ResumeEditorTabs';
import type { ResumeAccess } from '@/lib/resumeAccess';
import { DEFAULT_PUBLIC_RESUME_ACCESS } from '@/lib/resumeAccess';

import SkeletonPreview from '@/components/curriculos/preview/SkeletonPreview';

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
  access?: ResumeAccess;
  completePriceLabel?: string;
  onLockedFeatureClick?: (origin: string) => void;
  onBasicSave?: () => void;
  originalFile?: File | null;
  originalRawText?: string;
}

type TabType = 'basic' | 'experience' | 'education' | 'skills' | 'projects' | 'languages' | 'certifications';

const TAB_DEFINITIONS: { id: TabType; labelKey: string; icon: LucideIcon }[] = [
  { id: 'basic', labelKey: 'canvas.editorTabBasic', icon: User },
  { id: 'experience', labelKey: 'canvas.editorTabExperience', icon: Briefcase },
  { id: 'education', labelKey: 'canvas.editorTabEducation', icon: GraduationCap },
  { id: 'skills', labelKey: 'canvas.editorTabSkills', icon: Code },
  { id: 'projects', labelKey: 'canvas.editorTabProjects', icon: FolderGit2 },
  { id: 'languages', labelKey: 'canvas.editorTabLanguages', icon: Languages },
  { id: 'certifications', labelKey: 'canvas.editorTabCertifications', icon: Award },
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
  access = DEFAULT_PUBLIC_RESUME_ACCESS,
  completePriceLabel,
  onLockedFeatureClick,
  onBasicSave,
  originalFile,
  originalRawText = '',
}: EditResumeModalProps) {
  const { t } = useSafeTranslation();
  const [formData, setFormData] = useState<ResumeFormData>(initialData as unknown as ResumeFormData);
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  const canEditFull = access.canEditFull;
  const tabs = TAB_DEFINITIONS.map((tab) => ({
    id: tab.id,
    label: t(tab.labelKey),
    icon: tab.icon,
    locked: tab.id !== 'basic' && !canEditFull,
  }));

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
    if (!canEditFull) {
      onBasicSave?.();
    }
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
      case 'basic':
        return <BasicInfoTab data={formData} onChange={handleUpdate} />;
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
        return <BasicInfoTab data={formData} onChange={handleUpdate} />;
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
          <DialogTitle className="text-xl font-bold uppercase tracking-tight flex items-center gap-2">
            <div className="h-8 w-1 bg-brand rounded-full" />
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Edite as informações do seu currículo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-row overflow-hidden bg-background">
          {/* Coluna Esquerda: Editor */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="border-b border-border/70 bg-background px-4 py-3">
              <ResumeEditorTabs
                sections={tabs}
                activeSection={activeTab}
                onSectionChange={setActiveTab}
                onLockedSectionClick={(section) => onLockedFeatureClick?.(`editor_tab_${section}`)}
              />
            </div>

            <div className="min-w-0 flex-1 overflow-y-auto bg-background">
              <div className="mx-auto w-full max-w-4xl px-7 py-8" role="tabpanel">
                {!canEditFull && (
                  <div className="mb-6 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                          {t('canvas.editorLockedMessage')}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="brand"
                        size="sm"
                        onClick={() => onLockedFeatureClick?.('editor_unlock_banner')}
                        className="shrink-0 text-xs font-bold"
                      >
                        {t('canvas.unlockFullEditingCta', { price: completePriceLabel ?? '' })}
                      </Button>
                    </div>
                  </div>
                )}
                {renderActiveTab()}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Preview do Currículo Original */}
          {(originalFile || originalRawText.trim()) && (
            <div className="hidden lg:flex w-[380px] xl:w-[420px] flex-col border-l border-border/50 bg-slate-50/50 overflow-y-auto p-5 shrink-0 select-none">
              <SkeletonPreview
                file={originalFile}
                rawText={originalRawText}
                hasResume={true}
              />
            </div>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 mt-auto flex items-center justify-end gap-3 rounded-none border-t border-border bg-background px-6 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground sm:mr-auto text-left">
            {footerHint}
          </p>
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
            <Button variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto" disabled={isSaving}>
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
