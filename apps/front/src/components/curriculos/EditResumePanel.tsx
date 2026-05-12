'use client';

import { useState } from 'react';
import { User, FileText, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, type LucideIcon } from 'lucide-react';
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
import ResumeEditorTabs from './ResumeEditorTabs';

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

interface EditResumePanelProps {
  initialData: Record<string, unknown>;
  onSave: (data: Record<string, unknown>) => void;
}

export default function EditResumePanel({ initialData, onSave }: EditResumePanelProps) {
  const [formData, setFormData] = useState<ResumeFormData>(initialData as unknown as ResumeFormData);
  const [activeTab, setActiveTab] = useState<TabType>('personal');

  const handleUpdate = (updates: Partial<ResumeFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleSave = () => {
    onSave(formData as unknown as Record<string, unknown>);
  };

  const handleReset = () => {
    setFormData(initialData as unknown as ResumeFormData);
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
    <section className="flex min-h-[640px] flex-col overflow-hidden rounded-xl border border-border/70 bg-surface/20 dark:border-border/90 dark:bg-surface/35">
      <div className="border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-foreground">Editor de conteudo</h2>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleReset} className="h-8 px-3 text-xs font-semibold text-muted-foreground hover:text-foreground">
              Reverter
            </Button>
            <Button variant="outline" size="sm" onClick={handleSave} className="h-8 rounded-md border-brand/30 px-4 text-xs font-semibold text-brand hover:bg-brand/5">
              Salvar
            </Button>
          </div>
        </div>
      </div>

      <div className="border-b border-border/70 bg-muted/10 px-2 py-2 dark:bg-muted/20">
        <ResumeEditorTabs
          sections={TABS}
          activeSection={activeTab}
          onSectionChange={setActiveTab}
          className="px-1"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6">
        <div role="tabpanel" className="min-w-0">
          {renderActiveTab()}
        </div>
      </div>
    </section>
  );
}
