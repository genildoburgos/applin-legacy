'use client';

import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

const plans = [
  {
    id: 'FREE',
    title: 'FREE',
    price: 0,
    credits: 1,
    description: 'Para testar a adaptação com seu currículo real.',
    features: [
      '1 crédito de exportação',
      'Template Minimalist',
      'Adaptação para uma vaga específica',
      'Preview antes de exportar',
    ],
    highlight: false,
  },
  {
    id: 'CLASSIC',
    title: 'CLASSIC',
    price: 29,
    credits: 3,
    description: 'Para quem quer se candidatar com mais consistência.',
    features: [
      '3 créditos de exportação',
      'Minimalist, Harvard e Professional',
      'Versões para diferentes vagas',
      'Preview e edição antes do PDF',
      'Suporte via chat',
    ],
    highlight: true,
  },
  {
    id: 'ELITE',
    title: 'ELITE',
    price: 49,
    credits: 7,
    description: 'Para quem quer mais modelos, volume e flexibilidade.',
    features: [
      '7 créditos de exportação',
      'Todos os modelos (Modern e LinkedIn)',
      'Mais liberdade para criar versões por vaga',
      'Ideal para candidaturas frequentes',
      'Suporte prioritário',
    ],
    highlight: false,
  }
];

export default function PlanosPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CurriculosHeader />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Hero */}
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-brand/20 text-brand bg-brand/5 px-3 py-1">
              Preços Transparentes
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6">
              Escolha como quer <span className="text-brand">evoluir</span> suas candidaturas.
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Use créditos para gerar e exportar versões adaptadas do seu currículo para vagas específicas, com preview antes do PDF final.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {plans.map((plan) => {
              return (
                <Card 
                  key={plan.id}
                  className={`relative flex flex-col transition-all duration-300 ${
                    plan.highlight 
                      ? 'border-brand shadow-xl shadow-brand/10 scale-105 z-10' 
                      : 'border-border hover:border-brand/30'
                  }`}
                >
                  {plan.highlight && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-brand text-brand-foreground hover:bg-brand px-4 py-1 shadow-md">
                        MAIS POPULAR
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="pt-8 text-center">
                    <CardTitle className="text-2xl font-bold">{plan.title}</CardTitle>
                    <CardDescription className="min-h-[48px] mt-2">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-grow flex flex-col items-center py-6 gap-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">R$ {plan.price.toFixed(2)}</span>
                    </div>
                    <Badge variant="secondary" className="mt-2 bg-brand/10 text-brand border-none">
                      {plan.credits} {plan.credits === 1 ? 'crédito' : 'créditos'}
                    </Badge>

                    <ul className="w-full mt-8 space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-muted-foreground">
                          <Check className="h-4 w-4 text-brand mr-3 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  {/* <CardFooter className="pb-8">
                    <Button 
                      variant={plan.highlight ? "brand" : "outline"} 
                      className="w-full h-12 text-base font-bold rounded-lg" 
                      disabled
                    >
                      Em breve
                    </Button>
                  </CardFooter> */}
                </Card>
              );
            })}
          </div>

          {/* Footer info */}
          <div className="mt-16 text-center text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-center gap-4 md:gap-12 py-8 border-t border-border/50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Pagamento Seguro
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-brand" />
              Créditos sem expiração
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-brand" />
              Suporte prioritário
            </div>
          </div>
          {/* CTA Section */}
          <div className="mt-20 text-center bg-brand/5 rounded-3xl p-8 md:p-12 border border-brand/10">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Pronto para adaptar seu currículo para uma vaga real?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Comece com o currículo que você já tem, revise o resultado e exporte quando estiver pronto.
            </p>
            <Button asChild size="lg" className="h-14 px-8 text-lg font-bold shadow-lg shadow-brand/20">
              <a href="/curriculos">Adaptar meu currículo agora</a>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
