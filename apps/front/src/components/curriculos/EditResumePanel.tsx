'use client';

import { useState } from 'react';
import { User, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, type LucideIcon } from 'lucide-react';
import { ResumeFormData } from '@/types/resume';
import BasicInfoTab from './edit-tabs/BasicInfoTab';
import ExperienceTab from './edit-tabs/ExperienceTab';
import EducationTab from './edit-tabs/EducationTab';
import SkillsTab from './edit-tabs/SkillsTab';
import ProjectsTab from './edit-tabs/ProjectsTab';
import LanguagesTab from './edit-tabs/LanguagesTab';
import CertificationsTab from './edit-tabs/CertificationsTab';
import ResumeEditorTabs from './ResumeEditorTabs';
import type { ResumeAccess } from '@/lib/resumeAccess';
import { DEFAULT_PUBLIC_RESUME_ACCESS } from '@/lib/resumeAccess';

type TabType = 'basic' | 'experience' | 'education' | 'skills' | 'projects' | 'languages' | 'certifications';

const TABS: { id: TabType; label: string; icon: LucideIcon }[] = [
  { id: 'basic', label: 'Dados iniciais', icon: User },
  { id: 'experience', label: 'Experiencia', icon: Briefcase },
  { id: 'education', label: 'Formacao', icon: GraduationCap },
  { id: 'skills', label: 'Competencias', icon: Code },
  { id: 'projects', label: 'Projetos', icon: FolderGit2 },
  { id: 'languages', label: 'Idiomas', icon: Languages },
  { id: 'certifications', label: 'Certificacoes', icon: Award },
];

interface EditResumePanelProps {
  initialData: Record<string, unknown>;
  baseProfileData?: Record<string, unknown>;
  onSave: (data: Record<string, unknown>) => void;
  access?: ResumeAccess;
  onLockedFeatureClick?: (origin: string) => void;
}

export default function EditResumePanel({
  initialData,
  baseProfileData,
  onSave,
  access = DEFAULT_PUBLIC_RESUME_ACCESS,
  onLockedFeatureClick,
}: EditResumePanelProps) {
  const [formData, setFormData] = useState<ResumeFormData>(initialData as unknown as ResumeFormData);
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  const tabs = TABS.map((tab) => ({
    ...tab,
    locked: tab.id !== 'basic' && !access.canEditFull,
  }));

  const handleUpdate = (updates: Partial<ResumeFormData>) => {
    setFormData((prev) => {
      const next = { ...prev, ...updates };
      onSave(next as unknown as Record<string, unknown>);
      return next;
    });
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'basic':
        return <BasicInfoTab data={formData} baseData={baseProfileData} onChange={handleUpdate} />;
      case 'experience':
        return <ExperienceTab data={formData} baseData={baseProfileData} onChange={handleUpdate} />;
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
        return <BasicInfoTab data={formData} baseData={baseProfileData} onChange={handleUpdate} />;
    }
  };

  return (
    <section className="flex min-h-[640px] flex-col overflow-hidden rounded-xl border border-border/70 bg-background dark:border-border/90">
      <div className="border-b border-border/70 bg-background px-2 py-2">
        <ResumeEditorTabs
          sections={tabs}
          activeSection={activeTab}
          onSectionChange={setActiveTab}
          onLockedSectionClick={(section) => onLockedFeatureClick?.(`editor_tab_${section}`)}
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
