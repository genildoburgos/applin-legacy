"use client";

import Image from "next/image";
import Slider, { type Settings } from "react-slick";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { formatCurrency } from "@/lib/billing";

interface ServiceCard {
  id: string;
  title: string;
  priceInCents: number;
  image: string;
  alt: string;
  howItWorks: string;
  rating: number;
  reviewCount: number;
}

/** Projeção visual dos 6 serviços individuais do catálogo da API. */
const SERVICES: ServiceCard[] = [
  { id: "RESUME_OPTIMIZATION", title: "Otimização de currículo", priceInCents: 1900, image: "/images/produto/analise.png", alt: "Tela de análise de currículo do Applin", howItWorks: "Você envia seu currículo e recebe uma versão mais clara, organizada e pronta para compartilhar.", rating: 4.9, reviewCount: 150 },
  { id: "RESUME_PDF", title: "Currículo otimizado em PDF", priceInCents: 990, image: "/images/produto/gerar.png", alt: "Tela de geração de currículo do Applin", howItWorks: "A partir das suas informações, geramos um currículo final em PDF para você baixar e enviar.", rating: 4.8, reviewCount: 96 },
  { id: "RESUME_ADAPTATION", title: "Adaptação de currículo para uma vaga", priceInCents: 1900, image: "/images/produto/edicao.png", alt: "Tela de edição de currículo do Applin", howItWorks: "Você informa a vaga e o currículo é ajustado para destacar as experiências mais relacionadas.", rating: 4.9, reviewCount: 128 },
  { id: "COVER_LETTER", title: "Carta de apresentação", priceInCents: 1500, image: "/images/blog/articles/career-change-resume/cover-square.webp", alt: "Pessoa organizando sua apresentação profissional", howItWorks: "Organizamos uma carta objetiva a partir da sua trajetória e das informações da oportunidade.", rating: 4.8, reviewCount: 64 },
  { id: "APPLICATION_MATERIALS", title: "Materiais de candidatura", priceInCents: 1900, image: "/images/produto/app.png", alt: "Aplicativo do Applin para apoiar candidaturas", howItWorks: "Preparamos os principais textos para acompanhar sua candidatura por e-mail ou WhatsApp.", rating: 4.9, reviewCount: 78 },
  { id: "INTERVIEW_PREPARATION", title: "Preparação para entrevista", priceInCents: 1900, image: "/images/hr_specialist_smiling.jpg", alt: "Profissional se preparando para uma entrevista", howItWorks: "Você recebe perguntas, respostas sugeridas e orientações para conversar melhor sobre sua experiência.", rating: 4.8, reviewCount: 42 },
];

const CONFIGURED_PRICES = {
  RESUME_OPTIMIZATION: process.env.NEXT_PUBLIC_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL,
  RESUME_PDF: process.env.NEXT_PUBLIC_SERVICE_RESUME_PDF_PRICE_BRL,
  RESUME_ADAPTATION: process.env.NEXT_PUBLIC_SERVICE_RESUME_ADAPTATION_PRICE_BRL,
  COVER_LETTER: process.env.NEXT_PUBLIC_SERVICE_COVER_LETTER_PRICE_BRL,
  APPLICATION_MATERIALS: process.env.NEXT_PUBLIC_SERVICE_APPLICATION_MATERIALS_PRICE_BRL,
  INTERVIEW_PREPARATION: process.env.NEXT_PUBLIC_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL,
};

function getServicePrice(service: ServiceCard): string {
  const configuredPrice = Number(CONFIGURED_PRICES[service.id as keyof typeof CONFIGURED_PRICES]);
  const priceInCents = Number.isFinite(configuredPrice) && configuredPrice > 0
    ? Math.round(configuredPrice * 100)
    : service.priceInCents;

  return formatCurrency(priceInCents / 100);
}

function SliderArrow({ direction, onClick }: { direction: "prev" | "next"; onClick?: () => void }) {
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Serviço anterior" : "Próximo serviço"}
      onClick={onClick}
      className={`absolute bottom-[-68px] z-10 flex size-9 items-center justify-center rounded-full bg-card text-brand shadow-sm transition hover:bg-brand hover:text-brand-foreground md:bottom-[-28px] ${direction === "prev" ? "right-12" : "right-0"}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

const sliderSettings: Settings = {
  infinite: true,
  autoplay: true,
  autoplaySpeed: 4500,
  pauseOnHover: true,
  speed: 350,
  slidesToShow: 3,
  slidesToScroll: 1,
  dots: true,
  prevArrow: <SliderArrow direction="prev" />,
  nextArrow: <SliderArrow direction="next" />,
  appendDots: (dots) => <ul className="services-slider-dots">{dots}</ul>,
  customPaging: () => <span aria-hidden="true" />,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

export default function ServicesSection() {
  return (
    <section id="servicos" className="bg-muted/30 py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <h2 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-foreground md:text-5xl lg:text-[3.25rem]">
            Serviços
            <br />
            do Applin
          </h2>

          <div className="relative min-w-0 pb-16 md:pb-0">
            <Slider {...sliderSettings}>
              {SERVICES.map((service) => (
                <div key={service.id} className="px-1.5 py-1 md:px-2">
                  <article className="flex h-[475px] flex-col rounded-2xl bg-card p-3.5 shadow-sm transition-shadow hover:shadow-md md:h-[500px]">
                    <div className="relative aspect-[1.12/1] overflow-hidden rounded-xl bg-muted">
                      <Image src={service.image} alt={service.alt} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 42vw, 260px" className="object-cover transition-transform duration-500 hover:scale-105" />
                    </div>
                    <h3 className="mt-4 line-clamp-2 min-h-12 text-base font-semibold leading-snug text-foreground">{service.title}</h3>
                    <div className="mt-2 flex items-center gap-1.5" aria-label={`${service.rating.toFixed(1)} de 5 estrelas, ${service.reviewCount} avaliações`}>
                      <span className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star key={index} className="size-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </span>
                      <span className="text-xs text-muted-foreground">{service.rating.toFixed(1)} ({service.reviewCount})</span>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{service.howItWorks}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="text-sm text-muted-foreground"><strong className="text-brand">{getServicePrice(service)}</strong> por serviço</span>
                      <span className="flex size-8 shrink-0 items-center justify-center text-brand" aria-hidden="true"><ArrowRight className="size-5" /></span>
                    </div>
                  </article>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>
      <style jsx global>{`
        .services-slider-dots {
          position: static;
          display: flex !important;
          align-items: center;
          gap: 8px;
          margin: 28px 0 0;
          padding: 0;
          list-style: none;
        }

        .services-slider-dots li {
          width: 32px;
          height: 8px;
          margin: 0;
        }

        .services-slider-dots li button {
          width: 32px;
          height: 8px;
          padding: 0;
          font-size: 0;
        }

        .services-slider-dots li button span {
          display: block;
          width: 32px;
          height: 8px;
          border-radius: 9999px;
          background: var(--border);
          transition: background-color 250ms ease, transform 250ms ease;
        }

        .services-slider-dots li.slick-active button span {
          background: var(--brand);
          transform: scaleX(1.08);
        }
      `}</style>
    </section>
  );
}
