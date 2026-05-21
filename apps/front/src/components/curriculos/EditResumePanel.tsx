'use client';

import { useState } from 'react';
import { User, FileText, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, type LucideIcon } from 'lucide-react';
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
  baseProfileData?: Record<string, unknown>;
  onSave: (data: Record<string, unknown>) => void;
}

export default function EditResumePanel({ initialData, baseProfileData, onSave }: EditResumePanelProps) {
  const [formData, setFormData] = useState<ResumeFormData>(initialData as unknown as ResumeFormData);
  const [activeTab, setActiveTab] = useState<TabType>('personal');

  const handleUpdate = (updates: Partial<ResumeFormData>) => {
    setFormData((prev) => {
      const next = { ...prev, ...updates };
      onSave(next as unknown as Record<string, unknown>);
      return next;
    });
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'personal':
        return <PersonalTab data={formData} onChange={handleUpdate} />;
      case 'summary':
        return <SummaryTab data={formData} baseData={baseProfileData} onChange={handleUpdate} />;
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
        return <PersonalTab data={formData} onChange={handleUpdate} />;
    }
  };

  return (
    <section className="flex min-h-[640px] flex-col overflow-hidden rounded-xl border border-border/70 bg-background dark:border-border/90">
      <div className="border-b border-border/70 bg-background px-2 py-2">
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
