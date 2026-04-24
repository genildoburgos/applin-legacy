'use client';

interface ProcessLogAnimationProps {
  state: 'ANALYZING' | 'AUTH_PENDING' | 'RECOVERY_SYNC' | 'IDLE_DRAFT' | 'REVIEW_MODE' | 'FINAL_GEN' | 'ERROR';
}

const LOGS = [
  'Analisando densidade de palavras-chave da vaga alvo.',
  'Otimizando para leitura de 6 segundos por recrutadores.',
  'Aplicando estrutura ATS para reduzir risco de rejeição automática.',
];

export default function ProcessLogAnimation({ state }: ProcessLogAnimationProps) {
  if (state !== 'ANALYZING' && state !== 'AUTH_PENDING' && state !== 'RECOVERY_SYNC') {
    return null;
  }

  return (
    <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">Processamento</p>
      <ul className="mt-3 space-y-2">
        {LOGS.map((log) => (
          <li key={log} className="flex items-start gap-2 text-sm text-slate-300">
            <span className="mt-1 inline-block h-2 w-2 animate-pulse rounded-full bg-amber-300" />
            <span>{log}</span>
          </li>
        ))}
      </ul>
      {state === 'AUTH_PENDING' ? (
        <p className="mt-4 text-sm text-slate-200">
          A análise inicial foi preparada. Entre para desbloquear a versão otimizada.
        </p>
      ) : null}
    </section>
  );
}
