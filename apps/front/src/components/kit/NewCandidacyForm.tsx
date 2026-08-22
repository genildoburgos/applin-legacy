'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { AppKitSummary } from '@/services/app-auth.service';

export function NewCandidacyForm({ sourceKitId, onCreated }: { sourceKitId: string; onCreated: (kit: AppKitSummary) => void }) {
  const [jobDescription, setJobDescription] = useState('');
  const [planId, setPlanId] = useState('APPLICATION_KIT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post<{ kitId: string }>('/kits/reuse', { sourceKitId, jobDescription, planId });
      onCreated({ kitId: data.kitId, planId, status: 'PENDING', jobDescription, createdAt: Date.now() });
      setJobDescription('');
    } catch { setError('Não foi possível criar a candidatura.'); }
    finally { setLoading(false); }
  };
  return <div className="rounded-3xl border border-border/70 bg-card p-5"><h2 className="text-base font-black">Nova candidatura</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Reutilize seu perfil e informe apenas a nova vaga.</p><textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Cole aqui a descrição da vaga" className="mt-4 min-h-28 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-brand" /><div className="mt-3 flex flex-col gap-3 sm:flex-row"><select value={planId} onChange={(event) => setPlanId(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-xs font-semibold"><option value="CURRICULUM_PRO">Currículo Pro — R$ 19</option><option value="APPLICATION_KIT">Candidatura — R$ 37</option><option value="INTERVIEW_KIT">Candidatura + Entrevista — R$ 67</option></select><button type="button" disabled={loading || jobDescription.trim().length < 10} onClick={() => void submit()} className="h-11 flex-1 rounded-xl bg-foreground px-4 text-xs font-bold text-background disabled:opacity-50">{loading ? 'Criando...' : 'Criar candidatura'}</button></div>{error && <p className="mt-3 text-xs font-semibold text-destructive">{error}</p>}</div>;
}
