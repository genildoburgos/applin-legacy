'use client';

interface ProcessLogAnimationProps {
  state: 'ANALYZING' | 'AUTH_PENDING' | 'RECOVERY_SYNC' | 'IDLE_DRAFT' | 'REVIEW_MODE' | 'FINAL_GEN' | 'ERROR';
}

const LOGS = [
  'Analisando seu currículo e cruzando com a vaga...',
  'Identificando requisitos, palavras-chave e competências.',
  'Otimizando estrutura para uma versão mais direcionada.',
];

export default function ProcessLogAnimation({ state }: ProcessLogAnimationProps) {
  if (state !== 'ANALYZING' && state !== 'AUTH_PENDING' && state !== 'RECOVERY_SYNC') {
    return null;
  }

  return (
    <section className="rounded-xl border border-border bg-muted/50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">Processamento</p>
      <ul className="mt-3 space-y-2">
        {LOGS.map((log) => (
          <li key={log} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="mt-1 inline-block h-2 w-2 animate-pulse rounded-full bg-brand" />
            <span>{log}</span>
          </li>
        ))}
      </ul>
      {state === 'AUTH_PENDING' ? (
        <p className="mt-4 text-sm text-foreground">
          A análise inicial foi preparada. Entre para desbloquear a versão otimizada.
        </p>
      ) : null}
    </section>
  );
}
