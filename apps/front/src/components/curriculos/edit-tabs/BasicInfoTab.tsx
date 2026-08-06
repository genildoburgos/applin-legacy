'use client';

import { ResumeFormData } from '@/types/resume';
import PersonalTab from './PersonalTab';
import SummaryTab from './SummaryTab';

interface BasicInfoTabProps {
  data: ResumeFormData;
  baseData?: Record<string, unknown>;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function BasicInfoTab({ data, baseData, onChange }: BasicInfoTabProps) {
  return (
    <div className="grid gap-8">
      <PersonalTab data={data} onChange={onChange} />
      <SummaryTab data={data} baseData={baseData} onChange={onChange} />
    </div>
  );
}
