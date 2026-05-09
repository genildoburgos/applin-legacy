'use client';

import { useState } from 'react';
import { User, FileText, Briefcase, GraduationCap, Code, FolderGit2, Languages, Award, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ResumeFormData } from '@/types/resume';
import PersonalTab from './edit-tabs/PersonalTab';
import SummaryTab from './edit-tabs/SummaryTab';
import ExperienceTab from './edit-tabs/ExperienceTab';
import EducationTab from './edit-tabs/EducationTab';
import SkillsTab from './edit-tabs/SkillsTab';
import ProjectsTab from './edit-tabs/ProjectsTab';
import LanguagesTab from './edit-tabs/LanguagesTab';
import CertificationsTab from './edit-tabs/CertificationsTab';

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

  return (
    <section className="flex min-h-[640px] flex-col overflow-hidden rounded-xl border border-border/70 bg-surface/20">
      <div className="border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-foreground">Editor de conteúdo</h2>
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

      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[180px_minmax(0,1fr)]">
        <nav className="overflow-x-auto border-b border-border bg-muted/10 px-2 py-2 md:overflow-y-auto md:border-b-0 md:border-r md:px-2 md:py-4">
          <div className="flex gap-1 md:flex-col md:gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-2.5 rounded-md px-3 py-2 text-left transition-all md:w-full',
                    isActive 
                      ? 'bg-brand/10 text-brand' 
                      : 'text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5 shrink-0", isActive ? "opacity-100" : "opacity-70")} />
                  <span className="text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="min-w-0 overflow-y-auto px-4 py-5 md:px-6">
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
    </section>
  );
}
