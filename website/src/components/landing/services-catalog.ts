import { formatCurrency } from "@/lib/billing";

export interface ServiceCard {
  id: string;
  title: string;
  priceInCents: number;
  howItWorks: string;
  rating: number;
  reviewCount: number;
  imageSrc?: string;
  imageAlt?: string;
}

/** Catálogo único usado pela landing page e pela página geral de serviços. */
export const SERVICES: ServiceCard[] = [
  { id: "RESUME_OPTIMIZATION", title: "Revisão e otimização de currículo", priceInCents: 1900, howItWorks: "Você envia seu currículo e recebe uma versão mais clara, organizada e pronta para compartilhar.", rating: 4.9, reviewCount: 150, imageSrc: "/images/landing/candidates/profissional-administrativo-01.webp", imageAlt: "Profissional administrativa trabalhando no computador" },
  { id: "RESUME_ADAPTATION", title: "Adaptação de currículo para uma vaga", priceInCents: 1900, howItWorks: "Você informa a vaga e o currículo é ajustado para destacar as experiências mais relacionadas.", rating: 4.9, reviewCount: 128, imageSrc: "/images/landing/candidates/resultado-curriculo-01.webp", imageAlt: "Profissional conferindo documentos do currículo" },
  { id: "COVER_LETTER", title: "Carta de apresentação", priceInCents: 1500, howItWorks: "Organizamos uma carta objetiva a partir da sua trajetória e das informações da oportunidade.", rating: 4.8, reviewCount: 64, imageSrc: "/images/landing/candidates/hero-curriculo-02.webp", imageAlt: "Profissional trabalhando em um notebook" },
  { id: "APPLICATION_MATERIALS", title: "Materiais de candidatura", priceInCents: 1900, howItWorks: "Preparamos os principais textos para acompanhar sua candidatura por e-mail ou WhatsApp.", rating: 4.9, reviewCount: 78, imageSrc: "/images/landing/candidates/profissional-autonoma-01.webp", imageAlt: "Pessoa autônoma trabalhando em um notebook" },
  { id: "INTERVIEW_PREPARATION", title: "Preparação para entrevista", priceInCents: 1900, howItWorks: "Você recebe perguntas, respostas sugeridas e orientações para conversar melhor sobre sua experiência.", rating: 4.8, reviewCount: 42, imageSrc: "/images/landing/candidates/resultado-entrevista-01.webp", imageAlt: "Profissional analisando documentos em uma entrevista" },
];

const CONFIGURED_PRICES: Record<string, string | undefined> = {
  RESUME_OPTIMIZATION: process.env.NEXT_PUBLIC_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL,
  RESUME_ADAPTATION: process.env.NEXT_PUBLIC_SERVICE_RESUME_ADAPTATION_PRICE_BRL,
  COVER_LETTER: process.env.NEXT_PUBLIC_SERVICE_COVER_LETTER_PRICE_BRL,
  APPLICATION_MATERIALS: process.env.NEXT_PUBLIC_SERVICE_APPLICATION_MATERIALS_PRICE_BRL,
  INTERVIEW_PREPARATION: process.env.NEXT_PUBLIC_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL,
};

export function getServicePrice(service: ServiceCard): string {
  return formatCurrency(getServicePriceInCents(service) / 100);
}

export function getServicePriceInCents(service: ServiceCard): number {
  const configuredPrice = Number(CONFIGURED_PRICES[service.id]);
  return Number.isFinite(configuredPrice) && configuredPrice > 0
    ? Math.round(configuredPrice * 100)
    : service.priceInCents;
}

export interface KitOption {
  id: string;
  title: string;
  priceInCents: number;
  description: string;
  includes: string[];
  standaloneTotalInCents: number;
}

/** Ofertas compostas alinhadas ao PLAN_CATALOG e ao KIT_DELIVERY_PLAN_MATRIX da API. */
export const KIT_OPTIONS: KitOption[] = [
  {
    id: "CURRICULUM_PRO",
    title: "Currículo Pro — PDF + Word",
    priceInCents: 1900,
    description: "Um currículo claro, organizado e entregue nos dois formatos que você mais usa.",
    includes: ["Currículo otimizado em PDF", "Currículo em Word"],
    standaloneTotalInCents: 1900,
  },
  {
    id: "APPLICATION_KIT",
    title: "Kit de candidatura",
    priceInCents: 3700,
    description: "Tudo o que você precisa para se candidatar a uma vaga.",
    includes: [
      "Currículo otimizado em PDF e Word",
      "Currículo adaptado para a vaga em PDF e Word",
      "Materiais de candidatura",
      "Carta de apresentação",
    ],
    standaloneTotalInCents: 7200,
  },
  {
    id: "INTERVIEW_KIT",
    title: "Kit completo de candidatura e entrevista",
    priceInCents: 6700,
    description: "Candidatura completa e preparação para conversar com o recrutador.",
    includes: [
      "Tudo do Kit de candidatura",
      "Materiais de candidatura com apresentação pessoal",
      "Preparação para entrevista",
    ],
    standaloneTotalInCents: 11000,
  },
];

const CONFIGURED_KIT_PRICES: Record<string, string | undefined> = {
  CURRICULUM_PRO: process.env.NEXT_PUBLIC_SERVICE_CURRICULUM_PRO_PRICE_BRL,
  APPLICATION_KIT: process.env.NEXT_PUBLIC_SERVICE_APPLICATION_KIT_PRICE_BRL,
  INTERVIEW_KIT: process.env.NEXT_PUBLIC_SERVICE_INTERVIEW_KIT_PRICE_BRL,
};

export function getKitPrice(kit: KitOption): string {
  const configuredPrice = Number(CONFIGURED_KIT_PRICES[kit.id]);
  const priceInCents = Number.isFinite(configuredPrice) && configuredPrice > 0
    ? Math.round(configuredPrice * 100)
    : kit.priceInCents;

  return formatCurrency(priceInCents / 100);
}

export function getKitSavings(kit: KitOption): string {
  const configuredPrice = Number(CONFIGURED_KIT_PRICES[kit.id]);
  const priceInCents = Number.isFinite(configuredPrice) && configuredPrice > 0
    ? Math.round(configuredPrice * 100)
    : kit.priceInCents;
  const savingsInCents = Math.max(0, kit.standaloneTotalInCents - priceInCents);

  return formatCurrency(savingsInCents / 100);
}
