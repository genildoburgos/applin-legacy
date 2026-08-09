'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createApiCanvasV2Client } from './canvas-v2.client';
import { CANVAS_V2_SESSION_KEY, parseCanvasV2State, serializeCanvasV2State } from './canvas-v2-session';
import type { CanvasV2Decision, CanvasV2State, CanvasV2Step } from './canvas-v2.types';

const initialState: CanvasV2State = {
  version: 1,
  step: 'goal',
  goal: null,
  source: null,
  profile: { name: '', email: '', desiredRole: '', summary: '', experience: '' },
  decision: null,
};

const steps: CanvasV2Step[] = ['goal', 'source', 'profile', 'review', 'offer'];

export default function CanvasV2Onboarding() {
  const [state, setState] = useState<CanvasV2State>(() => {
    if (typeof window === 'undefined') return initialState;
    return parseCanvasV2State(window.localStorage.getItem(CANVAS_V2_SESSION_KEY)) ?? initialState;
  });
  const [submitted, setSubmitted] = useState<CanvasV2Decision>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.localStorage.setItem(CANVAS_V2_SESSION_KEY, serializeCanvasV2State(state));
  }, [state]);

  useEffect(() => {
    const draft = state.draft;
    if (!draft || state.status?.generationStatus === 'COMPLETED' || state.status?.generationStatus === 'FAILED') return;
    let cancelled = false;
    void createApiCanvasV2Client().getStatus(draft.resumeId, draft.publicEditToken)
      .then((status) => { if (!cancelled) update({ status }); })
      .catch(() => undefined);
    return () => { cancelled = true; };
    // The draft id is the stable persisted session identity; status updates must not restart this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.draft?.resumeId]);

  const stepIndex = steps.indexOf(state.step);
  const canContinue = useMemo(() => {
    if (state.step === 'goal') return state.goal !== null;
    if (state.step === 'source') return state.source !== null;
    if (state.step === 'profile') return state.profile.name.trim() !== '' && state.profile.email.includes('@') && state.profile.desiredRole.trim() !== '';
    return true;
  }, [state]);

  const update = (changes: Partial<CanvasV2State>) => setState((current) => ({ ...current, ...changes }));
  const updateProfile = (field: keyof CanvasV2State['profile'], value: string) => {
    setState((current) => ({ ...current, profile: { ...current.profile, [field]: value } }));
  };
  const next = () => {
    if (!canContinue) return;
    const nextStep = steps[Math.min(stepIndex + 1, steps.length - 1)];
    update({ step: nextStep });
  };
  const chooseDecision = async (decision: CanvasV2Decision) => {
    if (!decision || busy) return;
    if (decision !== 'FREE') {
      setError('A compra será adicionada em uma etapa posterior. Continue gratuitamente para ver a prévia.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const client = createApiCanvasV2Client();
      const draftIdempotencyKey = state.draftIdempotencyKey ?? `canvas-v2-${crypto.randomUUID()}`;
      const finalizeIdempotencyKey = state.finalizeIdempotencyKey ?? `canvas-v2-finalize-${crypto.randomUUID()}`;
      update({ decision, draftIdempotencyKey, finalizeIdempotencyKey });
      const request = {
        source: { kind: state.source ?? 'scratch', profile: state.profile },
        job: { targetRole: state.profile.desiredRole, specific: false },
        preferences: { language: 'pt' as const, templateId: 'harvard' },
        contact: { email: state.profile.email, consentGiven: true },
      };
      const draftResponse = state.draft ?? await client.createDraft(request, draftIdempotencyKey);
      update({ draft: draftResponse });
      let status = await client.finalizeDraft(draftResponse.resumeId, draftResponse.publicEditToken, finalizeIdempotencyKey);
      update({ status });
      for (let attempt = 0; attempt < 20 && (status.generationStatus === 'QUEUED' || status.generationStatus === 'PROCESSING'); attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 750));
        status = await client.getStatus(draftResponse.resumeId, draftResponse.publicEditToken);
        update({ status });
      }
      if (status.generationStatus === 'COMPLETED') {
        setSubmitted('FREE');
        window.location.assign('/canvas/resultado');
      } else if (status.generationStatus === 'FAILED') {
        setError('Não foi possível gerar seu currículo agora. Você pode tentar novamente.');
      }
    } catch {
      setError('Não foi possível conectar ao serviço. Tente novamente em instantes.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto box-border min-w-0 w-[calc(100vw_-_2rem)] max-w-full overflow-x-hidden px-4 py-8 pb-28 sm:w-full sm:max-w-2xl" aria-labelledby="canvas-v2-title">
      <div className="mb-8" aria-label={`Etapa ${stepIndex + 1} de ${steps.length}`}>
        <div className="h-1 rounded bg-muted" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={stepIndex + 1}>
          <div className="h-1 rounded bg-brand transition-all" style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} />
        </div>
      </div>
      <h1 id="canvas-v2-title" className="mb-2 text-2xl font-bold">Vamos preparar seu currículo</h1>
      <p className="mb-8 w-full max-w-full break-words text-muted-foreground">Você pode voltar depois. Seu progresso fica salvo neste dispositivo.</p>

      {state.step === 'goal' && <section aria-labelledby="goal-title"><h2 id="goal-title" className="mb-4 text-xl font-semibold">O que você quer fazer?</h2><div className="grid min-w-0 gap-3 sm:grid-cols-2"><Button className="min-w-0 whitespace-normal break-words" variant={state.goal === 'improve' ? 'brand' : 'outline'} onClick={() => update({ goal: 'improve' })}>Melhorar um currículo que já tenho</Button><Button className="min-w-0 whitespace-normal break-words" variant={state.goal === 'scratch' ? 'brand' : 'outline'} onClick={() => update({ goal: 'scratch' })}>Criar meu currículo do zero</Button></div></section>}
      {state.step === 'source' && <section aria-labelledby="source-title"><h2 id="source-title" className="mb-4 text-xl font-semibold">Como começamos?</h2><div className="grid min-w-0 gap-3 sm:grid-cols-2"><Button className="min-w-0 whitespace-normal break-words" variant={state.source === 'existing' ? 'brand' : 'outline'} onClick={() => update({ source: 'existing' })}>Enviar currículo existente</Button><Button className="min-w-0 whitespace-normal break-words" variant={state.source === 'scratch' ? 'brand' : 'outline'} onClick={() => update({ source: 'scratch' })}>Preencher informações</Button></div></section>}
      {state.step === 'profile' && <section aria-labelledby="profile-title" className="space-y-4"><h2 id="profile-title" className="text-xl font-semibold">Conte o essencial</h2><Input aria-label="Nome" placeholder="Seu nome" value={state.profile.name} onChange={(event) => updateProfile('name', event.target.value)} /><Input aria-label="E-mail" type="email" placeholder="seu@email.com" value={state.profile.email} onChange={(event) => updateProfile('email', event.target.value)} /><Input aria-label="Cargo desejado" placeholder="Cargo ou tipo de trabalho" value={state.profile.desiredRole} onChange={(event) => updateProfile('desiredRole', event.target.value)} /><Textarea aria-label="Experiência" placeholder="Conte brevemente sua experiência ou diga se ainda não tem" value={state.profile.experience} onChange={(event) => updateProfile('experience', event.target.value)} /></section>}
      {state.step === 'review' && <section aria-labelledby="review-title" className="rounded-xl border p-5"><h2 id="review-title" className="mb-4 text-xl font-semibold">Confira as informações</h2><dl className="space-y-2 text-sm"><div><dt className="font-semibold">Objetivo</dt><dd>{state.goal === 'scratch' ? 'Criar do zero' : 'Melhorar currículo existente'}</dd></div><div><dt className="font-semibold">Nome</dt><dd>{state.profile.name}</dd></div><div><dt className="font-semibold">Cargo desejado</dt><dd>{state.profile.desiredRole}</dd></div></dl></section>}
      {state.step === 'offer' && <section aria-labelledby="offer-title"><h2 id="offer-title" className="mb-2 text-xl font-semibold">Escolha como continuar</h2><p className="mb-4 break-words text-muted-foreground">A prévia gratuita está disponível antes de qualquer compra.</p><div className="grid min-w-0 gap-3"><Button className="min-w-0 whitespace-normal break-words" variant="outline" disabled={busy} onClick={() => void chooseDecision('FREE')}>{busy ? 'Preparando sua prévia…' : 'Continuar gratuitamente e ver a prévia'}</Button><Button className="min-w-0 whitespace-normal break-words" variant="brand" disabled={busy} onClick={() => void chooseDecision('COMPLETE')}>Currículo completo</Button><Button className="min-w-0 whitespace-normal break-words" variant="outline" disabled={busy} onClick={() => void chooseDecision('PDF_ONLY')}>Baixar em PDF</Button></div>{error && <p className="mt-4 break-words text-destructive" role="alert">{error}</p>}{submitted && <p className="mt-4 break-words" role="status">Rascunho preparado para a opção {submitted}.</p>}</section>}

      {state.step !== 'offer' && <div className="mt-8 flex min-w-0 flex-col gap-3 sm:flex-row sm:justify-between"><Button className="w-full min-w-0 sm:w-auto" variant="ghost" disabled={stepIndex === 0} onClick={() => update({ step: steps[Math.max(stepIndex - 1, 0)] })}>Voltar</Button><Button className="w-full min-w-0 sm:w-auto" variant="brand" disabled={!canContinue} onClick={next}>Continuar</Button></div>}
    </main>
  );
}
