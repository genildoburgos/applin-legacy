'use client';

import { KitMaterialCard } from './KitMaterialCard';
import type { KitSnapshot } from '@/hooks/useKitPolling';
import { api } from '@/lib/api';

const ALL_MATERIALS = ['OPTIMIZED_RESUME', 'ATS_TEMPLATES', 'PDF', 'DOCX', 'ADAPTED_RESUME', 'COMPATIBILITY_REPORT', 'WHATSAPP_MESSAGE', 'EMAIL_TEXT', 'COVER_LETTER', 'INTERVIEW_QUESTIONS', 'SUGGESTED_ANSWERS', 'OBJECTIONS', 'PERSONAL_PITCH_30S', 'PERSONAL_PITCH_60S'];
const PLAN_MATERIALS: Record<string, string[]> = {
  CURRICULUM_PRO: ALL_MATERIALS.slice(0, 4),
  APPLICATION_KIT: ALL_MATERIALS.slice(0, 9),
  INTERVIEW_KIT: ALL_MATERIALS,
};

export function KitMaterialsPanel({ kit, onRefresh }: { kit: KitSnapshot; onRefresh?: () => void }) {
  const retry = async (materialType: string) => {
    await api.post(`/kits/${kit.kitId}/materials/${materialType}/retry`);
    onRefresh?.();
  };
  const unlocked = PLAN_MATERIALS[kit.planId] ?? Object.keys(kit.materials);
  return <section aria-label="Materiais do kit" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {ALL_MATERIALS.map((type) => <KitMaterialCard key={type} kitId={kit.kitId} materialType={type} material={kit.materials[type] ?? { status: 'PENDING' }} locked={!unlocked.includes(type)} onRetry={() => void retry(type)} />)}
  </section>;
}
