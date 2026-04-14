'use client';

import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { billingService } from '../../services/billing.service';

type BillingPlan = {
    id: 'pack_essential' | 'pack_pro' | 'pack_expert';
    title: string;
    credits: number;
    price: number;
    description: string;
    highlight?: boolean;
};

const PLANS: BillingPlan[] = [
    {
        id: 'pack_essential',
        title: '1 Currículo Otimizado',
        credits: 1,
        price: 14.9,
        description: 'Ideal para testar a qualidade da IA e publicar a primeira versão do currículo.',
    },
    {
        id: 'pack_pro',
        title: '3 Currículos Otimizados',
        credits: 3,
        price: 29.9,
        description: 'Bom para quem quer criar variações para vagas diferentes com melhor custo-benefício.',
        highlight: true,
    },
    {
        id: 'pack_expert',
        title: '10 Currículos Otimizados',
        credits: 10,
        price: 69.9,
        description: 'Para uso frequente, com maior economia por currículo gerado.',
    },
];

export default function PlanosPage() {
    const [loadingPlanId, setLoadingPlanId] = useState<BillingPlan['id'] | null>(null);
    const [error, setError] = useState<string>('');

    const handleTestCheckout = async (planId: BillingPlan['id']) => {
        setError('');
        setLoadingPlanId(planId);

        try {
            const response = await billingService.createCheckout(planId);
            window.location.href = response.initPoint;
        } catch {
            setError('Falha ao iniciar checkout. Verifique login e tente novamente.');
            setLoadingPlanId(null);
        }
    };

    return (
        <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-6 py-12">
            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-semibold">Planos Applin</h1>
                <p className="text-sm text-muted-foreground">
                    Escolha um plano e siga para o checkout seguro via Mercado Pago.
                </p>
            </div>

            {error ? (
                <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </p>
            ) : null}

            <div className="grid gap-4 md:grid-cols-3">
                {PLANS.map((plan) => {
                    const isLoading = loadingPlanId === plan.id;

                    return (
                        <div
                            key={plan.id}
                            className={`flex flex-col rounded-xl border p-6 shadow-sm ${
                                plan.highlight ? 'border-primary ring-1 ring-primary/20' : 'border-border'
                            }`}
                        >
                            {plan.highlight ? (
                                <span className="mb-3 inline-flex w-fit rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                                    Mais escolhido
                                </span>
                            ) : null}

                            <h2 className="text-xl font-semibold">{plan.title}</h2>
                            <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>

                            <div className="mt-6 space-y-1">
                                <p className="text-sm text-muted-foreground">Créditos</p>
                                <p className="text-2xl font-semibold">{plan.credits}</p>
                            </div>

                            <div className="mt-4 space-y-1">
                                <p className="text-sm text-muted-foreground">Preço</p>
                                <p className="text-2xl font-semibold">R$ {plan.price.toFixed(2)}</p>
                            </div>

                            <div className="mt-6">
                                <Button
                                    className="w-full"
                                    onClick={() => handleTestCheckout(plan.id)}
                                    disabled={Boolean(loadingPlanId)}
                                >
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
