"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle, Lock, MessageCircle, ShieldCheck, Mail } from "lucide-react";
import { formatOfferPrice, type BillingOfferCode } from "@/lib/billing";

import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { SafeTrans } from "@/components/common/SafeTrans";
import { getLocalizedInstitutionalHref } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

// ─── Plan data structure ────────────────────────────────────────────────────
// To add a new plan in the future, append a new object to this array.
// The `featured` flag controls which card gets the amber highlight treatment.
interface PlanConfig {
  id: string;
  titleKey: string;
  priceKey: string;
  offerCode?: BillingOfferCode;
  subtitleKey: string;
  ctaKey: string;
  featureKeys: string[];
  featured: boolean;
  badgeKey?: string;
  investmentTextKey?: string;
  trackPayload: Record<string, string>;
  href: "canvas" | string;
}

export default function PricingSection() {
  const hasTrackedRef = useRef(false);
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = pathname?.startsWith("/en") ? "en" : pathname?.startsWith("/es") ? "es" : "pt";
  const support = useSupportChannel(routeLocale);
  const refundHref = getLocalizedInstitutionalHref(pathname, "reembolso");

  useEffect(() => {
    if (!hasTrackedRef.current) {
      trackEvent("visualizou_precos_landing", { page_location: "landing-page" });
      hasTrackedRef.current = true;
    }
  }, []);

  const plans: PlanConfig[] = [
    {
      id: "free",
      titleKey: "pricing.freePlanTitle",
      priceKey: "pricing.freePlanPrice",
      subtitleKey: "pricing.freePlanSubtitle",
      ctaKey: "pricing.freeCta",
      featureKeys: [
        "pricing.freeFeature1",
        "pricing.freeFeature2",
        "pricing.freeFeature3",
        "pricing.freeFeature4",
      ],
      featured: false,
      trackPayload: { click_location: "landing-page_pricing", plan: "gratis" },
      href: "canvas",
    },
    {
      id: "pdf-only",
      titleKey: "pricing.pdfPlanTitle",
      priceKey: "",
      offerCode: "PDF_ONLY",
      subtitleKey: "pricing.pdfPlanSubtitle",
      ctaKey: "pricing.pdfCta",
      featureKeys: [
        "pricing.pdfFeature1",
        "pricing.pdfFeature2",
      ],
      featured: false,
      trackPayload: { click_location: "pricing_pdf_only", plan: "pdf_only" },
      href: "canvas",
    },
    {
      id: "complete",
      titleKey: "pricing.completePlanTitle",
      priceKey: "",
      offerCode: "COMPLETE",
      subtitleKey: "pricing.completePlanSubtitle",
      ctaKey: "pricing.completeCta",
      featureKeys: ["pricing.completeFeature1", "pricing.completeFeature2", "pricing.completeFeature3"],
      featured: true,
      badgeKey: "pricing.badge",
      trackPayload: { click_location: "pricing_complete", plan: "complete" },
      href: "canvas",
    },
  ];

  return (
    <section id="precos" className="relative overflow-hidden py-20 md:py-28 bg-background">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t("pricing.titlePrefix")}{" "}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
              {t("pricing.titleHighlight")}
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t("pricing.subtitle")}
          </p>
        </div>

        {/* Pricing grid */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
          {plans.map((plan) => {
            const priceLabel = plan.offerCode ? formatOfferPrice(plan.offerCode, "BR", routeLocale) : t(plan.priceKey);
            const href = plan.href === "canvas" ? buildCanvasUrl() : plan.href;

            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border bg-card p-6 md:p-8 transition-transform hover:-translate-y-1 ${
                  plan.featured
                    ? "border-amber-400 shadow-lg ring-2 ring-amber-300/60 z-10"
                    : "border-border shadow-sm"
                }`}
              >
                {/* Featured badge */}
                {plan.badgeKey && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-amber-400 text-amber-950 px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm">
                    {t(plan.badgeKey)}
                  </span>
                )}

                {/* Plan title */}
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mt-2">
                  {t(plan.titleKey)}
                </p>

                {/* Price */}
                <div className="mt-4">
                  <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                    {priceLabel}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{t(plan.subtitleKey)}</p>
                </div>

                {/* Divider */}
                <hr className="my-6 border-border" />

                {/* Features */}
                <ul className="flex-1 space-y-3">
                  {plan.featureKeys.map((key) => (
                    <li key={key} className="flex items-start gap-3">
                      <CheckCircle
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          plan.featured ? "text-amber-500" : "text-primary"
                        }`}
                      />
                      <span className="text-sm text-foreground/80">{t(key)}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="mt-8">
                  <Link
                    href={href}
                    onClick={() => {
                      trackEvent("clicou_comprar", plan.trackPayload);
                      trackEvent("landing_cta_clicked", {
                        click_location: plan.offerCode === "PDF_ONLY" ? "pricing_pdf_only" : plan.offerCode === "COMPLETE" ? "pricing_complete" : "pricing_free",
                        plan: plan.id,
                      });
                    }}
                    className={`inline-flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold uppercase tracking-wide transition-all ${
                      plan.featured
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg"
                        : "border border-border bg-transparent text-foreground hover:bg-muted"
                    }`}
                  >
                    {t(plan.ctaKey, { price: priceLabel })}
                  </Link>
                </div>

                {/* Investment footnote (paid plan only) or empty matching placeholder to align CTA buttons */}
                {plan.investmentTextKey ? (
                  <p className="mt-3 text-center text-[11px] text-amber-500 leading-relaxed font-medium">
                    {t(plan.investmentTextKey, { price: priceLabel })}
                  </p>
                ) : (
                  <p className="mt-3 text-center text-[11px] leading-relaxed font-medium invisible select-none" aria-hidden="true">
                    {t("pricing.investmentText", { price: priceLabel })}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        {/* Trust bar */}
        <div className="mx-auto mt-16 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-border/60 bg-card/60 px-8 py-6 md:flex-row md:gap-12">
            <Link
              href={refundHref}
              className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <span>
                <SafeTrans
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
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  support.type === "whatsapp"
                    ? "bg-[#25D366]/10 group-hover:bg-[#25D366]/20"
                    : "bg-info/10 group-hover:bg-info/20"
                }`}
              >
                {support.type === "whatsapp" ? (
                  <MessageCircle className="h-5 w-5 text-[#25D366]" />
                ) : (
                  <Mail className="h-5 w-5 text-info" />
                )}
              </div>
              <span>
                <SafeTrans
                  i18nKey="pricing.support"
                  components={[<strong key="0" className="font-semibold text-foreground" />]}
                  values={{ channel: support.label }}
                />
              </span>
            </a>

            <span className="hidden h-8 w-px bg-border md:block" aria-hidden />

            <span className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <span>
                <SafeTrans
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
