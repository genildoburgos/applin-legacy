"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle, Lock, MessageCircle, ShieldCheck, Mail } from "lucide-react";
import { useTranslation, Trans } from "react-i18next";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import { useMounted } from '@/hooks/useMounted';

export default function PricingSection() {
  const hasTrackedRef = useRef(false);
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();
  const support = useSupportChannel();
  const mounted = useMounted();

  useEffect(() => {
    if (!hasTrackedRef.current) {
      trackEvent("visualizou_precos_landing", { page_location: "landing-page" });
      hasTrackedRef.current = true;
    }
  }, []);

  if (!mounted) return null;

  return (
    <section id="precos" className="relative overflow-hidden py-20 md:py-28 bg-background">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t("pricing.titlePrefix")}{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t("pricing.titleHighlight")}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t("pricing.subtitle")}
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="mx-auto flex max-w-3xl justify-center items-stretch w-full">
          {/* Card 2: Paid Download */}
          <article className="relative flex flex-col md:flex-row rounded-2xl border border-amber-400 bg-card shadow-lg ring-2 ring-amber-300/60 z-10 p-6 md:p-8 transition-transform hover:-translate-y-1 w-full gap-6 md:gap-8 items-center md:items-stretch">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-amber-400 text-amber-950 px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm">
              {t("pricing.badge")}
            </span>

            {/* Left Content */}
            <div className="flex-1 flex flex-col justify-between w-full">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mt-2">
                  {t("pricing.planTitle")}
                </p>
                
                <div className="mt-4">
                  <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                    {MICRO_SAAS_PRICE_LABEL}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t("pricing.planSubtitle")}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href={buildCanvasUrl()}
                  onClick={() => trackEvent("clicou_comprar", { click_location: "landing-page_pricing", plan: "pago" })}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold uppercase tracking-wide transition-all shadow-md hover:shadow-lg"
                >
                  {t("pricing.cta", { price: MICRO_SAAS_PRICE_LABEL })}
                </Link>

                
              </div>
              <p className="mt-3 text-center text-[11px] text-amber-500 leading-relaxed font-medium">
                  {t("pricing.investmentText", { price: MICRO_SAAS_PRICE_LABEL })}
              </p>
            </div>

            {/* Divider */}
            <div className="my-6 md:my-0 h-px md:h-auto w-full md:w-px bg-border" aria-hidden="true" />

            {/* Right Content */}
            <div className="flex-1 flex flex-col justify-center w-full">
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span className="text-sm text-foreground/80">{t("pricing.feature1")}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span className="text-sm text-foreground/80">{t("pricing.feature2")}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span className="text-sm text-foreground/80">{t("pricing.feature3")}</span>
                </li>
                {/* <li className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span className="text-sm text-foreground/80">Dicas personalizadas de pontos fortes para a entrevista</span>
                </li> */}
                <li className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span className="text-sm text-foreground/80">{t("pricing.feature4")}</span>
                </li>
              </ul>
            </div>
          </article>

        </div>

        {/* Trust Bar */}
        <div className="mx-auto mt-16 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-border/60 bg-card/60 px-8 py-6 md:flex-row md:gap-12">
            <Link
              href="/reembolso"
              className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <span>
                <Trans
                  i18nKey="pricing.guarantee"
                  components={[<strong key="0" className="font-semibold text-foreground" />]}
                />
              </span>
            </Link>

            <span className="hidden h-8 w-px bg-border md:block" aria-hidden />

            <a
              href={support.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${support.type === 'whatsapp' ? 'bg-[#25D366]/10 group-hover:bg-[#25D366]/20' : 'bg-info/10 group-hover:bg-info/20'}`}>
                {support.type === 'whatsapp' ? (
                  <MessageCircle className="h-5 w-5 text-[#25D366]" />
                ) : (
                  <Mail className="h-5 w-5 text-info" />
                )}
              </div>
              <span>
                <Trans
                  i18nKey="pricing.support"
                  components={[<strong key="0" className="font-semibold text-foreground" />]}
                  values={{ channel: support.label }} // I'll assume I can pass values or just use the support.label
                />
              </span>
            </a>

            <span className="hidden h-8 w-px bg-border md:block" aria-hidden />

            <span className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Lock className="h-5 w-5 text-foreground/70" />
              </div>
              <span>
                <Trans
                  i18nKey="pricing.secure"
                  components={[<strong key="0" className="font-semibold text-foreground" />]}
                />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
