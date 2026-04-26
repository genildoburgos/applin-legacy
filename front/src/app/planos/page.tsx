'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { appService } from '@/services/app.service';
import { billingService } from '@/services/billing.service';
import { BillingPackage } from '@/types';

type PlanCard = {
  id: string;
  title: string;
  credits: number;
  price: number;
  description: string;
  highlight?: boolean;
};

function packageToPlan(id: string, pkg: BillingPackage): PlanCard {
  return {
    id,
    title: pkg.title,
    credits: pkg.credits,
    price: pkg.price,
    description: `Pacote com ${pkg.credits} credito(s) para novas geracoes ATS.`,
    highlight: id.includes('popular'),
  };
}

export default function PlanosPage() {
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [packages, setPackages] = useState<Record<string, BillingPackage>>({});

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await appService.getConfig();
        setPackages(config.billingPackages || {});
      } catch {
        setError('Falha ao carregar planos. Atualize a pagina para tentar novamente.');
      }
    };

    void loadConfig();
  }, []);

  const plans = useMemo(
    () => Object.entries(packages).map(([id, pkg]) => packageToPlan(id, pkg)),
    [packages]
  );

  const handleCheckout = async (planId: string) => {
    setError('');
    setLoadingPlanId(planId);

    try {
      const response = await billingService.createCheckout(planId);
      window.location.assign(response.initPoint);
    } catch {
      setError('Falha ao iniciar checkout. Verifique login e tente novamente.');
      setLoadingPlanId(null);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-12 sm:px-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold">Planos Applin</h1>
        <p className="text-sm text-muted-foreground">Escolha um plano e siga para o checkout seguro via Mercado Pago.</p>
      </div>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isLoading = loadingPlanId === plan.id;

          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-xl border bg-card p-6 shadow-sm ${plan.highlight ? 'border-brand ring-1 ring-brand/20' : 'border-border'}`}
            >
              {plan.highlight ? (
                <span className="mb-3 inline-flex w-fit rounded-full bg-brand px-3 py-1 text-xs font-medium text-brand-foreground">
                  Mais escolhido
                </span>
              ) : null}

              <h2 className="text-xl font-semibold">{plan.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>

              <div className="mt-6 space-y-1">
                <p className="text-sm text-muted-foreground">Creditos</p>
                <p className="text-2xl font-semibold">{plan.credits}</p>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-sm text-muted-foreground">Preco</p>
                <p className="text-2xl font-semibold">R$ {plan.price.toFixed(2)}</p>
              </div>

              <div className="mt-6">
                <Button variant={plan.highlight ? "brand" : "default"} className="w-full" onClick={() => handleCheckout(plan.id)} disabled={Boolean(loadingPlanId)}>
                  {isLoading ? 'Abrindo checkout...' : 'Comprar agora'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
