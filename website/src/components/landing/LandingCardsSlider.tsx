"use client";

import Slider, { type Settings } from "react-slick";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

function SliderArrow({ direction, onClick }: { direction: "prev" | "next"; onClick?: () => void }) {
  const isPrevious = direction === "prev";
  const Icon = isPrevious ? ArrowLeft : ArrowRight;

  return (
    <button
      type="button"
      aria-label={isPrevious ? "Card anterior" : "Próximo card"}
      onClick={onClick}
      className={`absolute bottom-[-68px] z-10 flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-foreground hover:text-background md:bottom-[-28px] ${isPrevious ? "right-12" : "right-0"}`}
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
  appendDots: (dots) => <ul className="landing-cards-slider-dots">{dots}</ul>,
  customPaging: () => <span aria-hidden="true" />,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

interface LandingCardsSliderProps {
  children: ReactNode;
  ariaLabel: string;
}

export default function LandingCardsSlider({ children, ariaLabel }: LandingCardsSliderProps) {
  return (
    <div className="landing-cards-slider relative min-w-0 pb-16 md:pb-0" aria-label={ariaLabel}>
      <Slider {...sliderSettings}>{children}</Slider>
      <style jsx global>{`
        .landing-cards-slider .slick-track {
          display: flex;
        }

        .landing-cards-slider .slick-slide {
          height: auto;
        }

        .landing-cards-slider .slick-slide > div {
          height: 100%;
        }

        .landing-cards-slider-dots {
          position: static;
          display: flex !important;
          align-items: center;
          gap: 8px;
          margin: 28px 0 0;
          padding: 0;
          list-style: none;
        }

        .landing-cards-slider-dots li {
          width: 32px;
          height: 8px;
          margin: 0;
        }

        .landing-cards-slider-dots li button {
          width: 32px;
          height: 8px;
          padding: 0;
          font-size: 0;
        }

        .landing-cards-slider-dots li button span {
          display: block;
          width: 32px;
          height: 8px;
          border-radius: 9999px;
          background: var(--border);
          transition: background-color 250ms ease, transform 250ms ease;
        }

        .landing-cards-slider-dots li.slick-active button span {
          background: var(--brand);
          transform: scaleX(1.08);
        }
      `}</style>
    </div>
  );
}
