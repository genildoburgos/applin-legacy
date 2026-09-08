"use client";

import { useState } from "react";
import Slider, { type Settings } from "react-slick";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MessageCircle, Star } from "lucide-react";
import { SERVICES } from "./services-catalog";
import { getWhatsAppUrl } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";

function SliderArrow({ direction, onClick }: { direction: "prev" | "next"; onClick?: () => void }) {
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Serviço anterior" : "Próximo serviço"}
      onClick={onClick}
      className={`absolute bottom-[-68px] z-10 flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-foreground hover:text-background md:bottom-[-28px] ${direction === "prev" ? "right-12" : "right-0"}`}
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
    { breakpoint: 1024, settings: { slidesToShow: 2, slidesToScroll: 1 } },
    { breakpoint: 768, settings: { slidesToShow: 1, slidesToScroll: 1 } },
    { breakpoint: 640, settings: { slidesToShow: 1, slidesToScroll: 1 } },
    { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
  ],
};

export default function ServicesSection() {
  const [mounted] = useState(true);

  return (
    <section id="servicos" className="bg-muted/40 py-16 md:py-24">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <div>
            <h2 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-foreground md:text-5xl lg:text-[3.25rem]">
              Serviços
            </h2>
          </div>

          <div className="relative min-w-0 pb-16 md:pb-0">
            <Slider key={mounted ? "client" : "server"} {...sliderSettings}>
              {SERVICES.map((service, index) => (
                <div key={service.id} className="px-1.5 py-1 md:px-2">
                  <a
                    href="/servicos"
                    aria-label={`Conheça o serviço ${service.title}`}
                    className="block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                  <article className="flex min-h-[340px] flex-col rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
                    <h3 className="line-clamp-2 min-h-12 text-base font-semibold leading-snug text-foreground">
                      {String(index + 1).padStart(2, "0")}. {service.title}
                    </h3>
                    {service.imageSrc && (
                      <Image
                        src={service.imageSrc}
                        alt={service.imageAlt ?? "Imagem ilustrativa do serviço"}
                        width={1200}
                        height={675}
                        className="mt-4 aspect-[16/7] w-full rounded-md object-cover"
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    )}
                    <div className="mt-2 flex items-center gap-1.5" aria-label={`${service.rating.toFixed(1)} de 5 estrelas, ${service.reviewCount} avaliações`}>
                      <span className="flex items-center gap-0.5 text-muted-foreground">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star key={index} className="size-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </span>
                      <span className="text-xs text-muted-foreground">{service.rating.toFixed(1)} ({service.reviewCount})</span>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{service.howItWorks}</p>
                    <div className="mt-auto flex justify-end pt-8">
                      <span className="flex size-8 shrink-0 items-center justify-center text-foreground" aria-hidden="true"><ArrowRight className="size-5" /></span>
                    </div>
                  </article>
                  </a>
                </div>
              ))}
            </Slider>
            <div className="mt-8 flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-center sm:gap-4">
              <p className="text-sm text-muted-foreground">Não sabe qual serviço combina com você?</p>
              <a href={getWhatsAppUrl("services", "Ola! Nao sei qual servico combina comigo e gostaria de receber uma orientacao.")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "services" })} className="inline-flex items-center gap-2 rounded-md bg-[#168c4a] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#11743d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168c4a] focus-visible:ring-offset-2"><MessageCircle className="size-4" aria-hidden="true" />Receba uma orientação pelo WhatsApp</a>
            </div>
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
