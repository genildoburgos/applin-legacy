"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  UserX,
  CreditCard,
  FileCheck,
  ExternalLink,
} from "lucide-react";

interface TrustItem {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    icon: <Lock className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Sem conta, sem senha",
    description:
      "Você não cria cadastro. Acessa pelo e-mail, usa o serviço e pronto — sem lembrar senha, sem perfil para vazar.",
  },
  {
    icon: <UserX className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Seus dados são seus",
    description: (
      <>
        Usamos as informações que você envia exclusivamente para gerar o seu
        currículo. Nada é repassado a terceiros.{" "}
        <Link
          href="/privacidade"
          className="inline-flex items-center gap-0.5 text-foreground underline-offset-2 hover:underline"
        >
          Ver política de privacidade
          <ExternalLink className="size-3" aria-hidden="true" />
        </Link>
      </>
    ),
  },
  {
    icon: <CreditCard className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Pagamento por plataformas confiáveis",
    description:
      "Aceitamos Mercado Pago (PIX, cartão de crédito) e Stripe. O Applin nunca vê os dados do seu cartão — o processamento é 100% feito pela plataforma de pagamento.",
  },
  {
    icon: <FileCheck className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Política de reembolso clara",
    description: (
      <>
        Se o resultado não for o que você esperava, temos uma política de
        reembolso objetiva.{" "}
        <Link
          href="/reembolso"
          className="inline-flex items-center gap-0.5 text-foreground underline-offset-2 hover:underline"
        >
          Ver política de reembolso
          <ExternalLink className="size-3" aria-hidden="true" />
        </Link>
      </>
    ),
  },
];

export default function TrustSection() {
  return (
    <section
      id="seguranca"
      className="bg-background py-20 md:py-28"
      aria-labelledby="trust-section-title"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:items-start">

          {/* Lado esquerdo — headline */}
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheck className="size-4 text-foreground/50" strokeWidth={1.5} />
              Privacidade e segurança
            </div>
            <h2
              id="trust-section-title"
              className="text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl"
            >
              Seus dados ficam{" "}
              <span className="text-[#fbbd08]">com você.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Nenhuma conta. Nenhum perfil permanente. Você manda as informações,
              a IA organiza, e o resultado chega no seu e-mail — simples assim.
            </p>
          </div>

          {/* Lado direito — itens de confiança */}
          <div className="grid gap-6 sm:grid-cols-2">
            {TRUST_ITEMS.map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  {item.icon}
                  <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
