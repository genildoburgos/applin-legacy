"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import type { BlogLocale, BlogPost } from "@/lib/seo/blog";

interface BlogProductGuideProps {
  post: BlogPost;
  enabled: boolean;
}

const translations = {
  "pt-BR": {
    title: "Como usar o Applin",
    steps: [
      {
        title: "1. Envie o currículo atual",
        description: "Faça o upload do seu arquivo em PDF, Word (.docx) ou simplesmente cole o texto atual no editor.",
      },
      {
        title: "2. Cole a descrição da vaga",
        description: "Adicione os requisitos e descrição da vaga desejada para alinhar os termos com a IA.",
      },
      {
        title: "3. Veja score e melhorias",
        description: "Receba uma análise ATS detalhada com nota de alinhamento e sugestões de palavras-chave.",
      },
      {
        title: "4. Revise o conteúdo",
        description: "Edite as experiências e seções diretamente no canvas interativo com feedback em tempo real.",
      },
      {
        title: "5. Baixe PDF e DOCX",
        description: "Baixe a versão final otimizada em PDF profissional ou em formato Word compatível.",
      },
    ],
    button: "Otimizar meu currículo agora",
  },
  "en-US": {
    title: "How to use Applin",
    steps: [
      {
        title: "1. Upload current resume",
        description: "Upload your PDF or Word (.docx) file, or paste your raw text directly into the editor.",
      },
      {
        title: "2. Paste job description",
        description: "Add the details of the job you are targeting to align your resume using AI.",
      },
      {
        title: "3. See score and feedback",
        description: "Get a detailed ATS analysis with compatibility scores and key terms suggestions.",
      },
      {
        title: "4. Review the content",
        description: "Edit your experiences and sections directly in the canvas with real-time feedback.",
      },
      {
        title: "5. Download PDF & DOCX",
        description: "Export your final optimized version in professional PDF or editable Word format.",
      },
    ],
    button: "Optimize my resume now",
  },
  "es-ES": {
    title: "Cómo usar Applin",
    steps: [
      {
        title: "1. Sube tu currículum",
        description: "Sube tu archivo PDF o Word (.docx), o pega tu texto directamente en el editor.",
      },
      {
        title: "2. Pega la descripción",
        description: "Añade la descripción de la oferta de empleo para alinear los términos con la IA.",
      },
      {
        title: "3. Ver score y mejoras",
        description: "Recibe un análisis ATS detallado con nota de compatibilidad y sugerencias de palabras clave.",
      },
      {
        title: "4. Revisa el contenido",
        description: "Edita las secciones y experiencias en el canvas interactivo con feedback en tiempo real.",
      },
      {
        title: "5. Descarga PDF y DOCX",
        description: "Descarga la versión optimizada en formato PDF profesional o en formato Word compatible.",
      },
    ],
    button: "Optimizar mi currículum ahora",
  },
};

const getIntroText = (articleId: string, locale: BlogLocale): string => {
  const intros = {
    "pt-BR": {
      "internship-resume": "Depois de organizar seus projetos acadêmicos, cursos e atividades extracurriculares, veja como é simples gerar seu currículo:",
      "gupy-resume-screening": "Depois de identificar as palavras-chave e entender as regras da plataforma, veja como passar na triagem:",
      "career-change-resume": "Depois de traduzir sua experiência e focar nos pontos fortes da nova área, siga estes passos no Applin:",
      "default": "Depois de planejar o conteúdo do seu currículo, veja como usar o Applin para otimizá-lo passo a passo:"
    },
    "en-US": {
      "internship-resume": "After organizing your academic projects, courses, and extracurricular activities, see how simple it is to generate your resume:",
      "gupy-resume-screening": "After identifying keywords and understanding the platform rules, see how to pass the screening process:",
      "career-change-resume": "After translating your experience and focusing on your new field's strengths, follow these steps on Applin:",
      "default": "After planning your resume content, here is how to use Applin step-by-step to optimize it:"
    },
    "es-ES": {
      "internship-resume": "Después de organizar tus proyectos académicos, cursos y actividades extracurriculares, mira qué sencillo es generar tu currículum:",
      "gupy-resume-screening": "Después de identificar las palabras clave y comprender las reglas de la plataforma, mira cómo superar el filtro:",
      "career-change-resume": "Después de adaptar tu experiencia y enfocarte en las fortalezas de la nueva área, sigue estos pasos en Applin:",
      "default": "Después de planificar el contenido de tu currículum, mira cómo usar Applin paso a paso para optimizarlo:"
    }
  };

  const localeIntros = intros[locale] || intros["pt-BR"];
  return localeIntros[articleId as keyof typeof localeIntros] || localeIntros["default"];
};

const Step1Illustration = () => (
  <svg viewBox="0 0 160 100" className="w-full h-24 text-muted-foreground/60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="100" rx="12" fill="currentColor" opacity="0.06" />
    <rect x="30" y="20" width="100" height="60" rx="6" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" fill="var(--surface)" />
    <path d="M80 38V62M80 38L72 46M80 38L88 46" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="50" y="68" width="60" height="4" rx="2" fill="currentColor" opacity="0.3" />
  </svg>
);

const Step2Illustration = () => (
  <svg viewBox="0 0 160 100" className="w-full h-24 text-muted-foreground/60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="100" rx="12" fill="currentColor" opacity="0.06" />
    <rect x="25" y="15" width="110" height="70" rx="6" stroke="currentColor" strokeWidth="2" fill="var(--surface)" />
    <rect x="35" y="28" width="90" height="4" rx="2" fill="currentColor" opacity="0.3" />
    <rect x="35" y="40" width="90" height="4" rx="2" fill="var(--primary)" opacity="0.8" />
    <rect x="35" y="52" width="70" height="4" rx="2" fill="currentColor" opacity="0.3" />
    <rect x="35" y="64" width="80" height="4" rx="2" fill="currentColor" opacity="0.3" />
  </svg>
);

const Step3Illustration = () => (
  <svg viewBox="0 0 160 100" className="w-full h-24 text-muted-foreground/60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="100" rx="12" fill="currentColor" opacity="0.06" />
    <circle cx="80" cy="50" r="28" stroke="currentColor" strokeWidth="3" fill="var(--surface)" />
    <circle cx="80" cy="50" r="28" stroke="var(--primary)" strokeWidth="3" strokeDasharray="176" strokeDashoffset="35" strokeLinecap="round" />
    <text x="80" y="55" fill="var(--foreground)" fontSize="14" fontWeight="700" textAnchor="middle">85%</text>
    <circle cx="102" cy="28" r="7" fill="var(--success)" />
    <path d="M99 28L101 30L105 26" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Step4Illustration = () => (
  <svg viewBox="0 0 160 100" className="w-full h-24 text-muted-foreground/60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="100" rx="12" fill="currentColor" opacity="0.06" />
    <rect x="20" y="20" width="75" height="60" rx="4" stroke="currentColor" strokeWidth="2" fill="var(--surface)" />
    <rect x="105" y="20" width="35" height="60" rx="4" stroke="currentColor" strokeWidth="2" fill="var(--surface)" />
    <line x1="30" y1="35" x2="65" y2="35" stroke="currentColor" strokeWidth="2" opacity="0.4" />
    <line x1="30" y1="48" x2="80" y2="48" stroke="var(--primary)" strokeWidth="2" />
    <line x1="30" y1="60" x2="55" y2="60" stroke="currentColor" strokeWidth="2" opacity="0.4" />
    <path d="M120 40H125M120 50H125" stroke="currentColor" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
  </svg>
);

const Step5Illustration = () => (
  <svg viewBox="0 0 160 100" className="w-full h-24 text-muted-foreground/60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="100" rx="12" fill="currentColor" opacity="0.06" />
    <rect x="35" y="25" width="40" height="50" rx="4" stroke="currentColor" strokeWidth="2" fill="var(--surface)" />
    <rect x="43" y="55" width="24" height="10" rx="2" fill="#f87171" opacity="0.9" />
    <text x="55" y="63" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">PDF</text>
    
    <rect x="85" y="25" width="40" height="50" rx="4" stroke="currentColor" strokeWidth="2" fill="var(--surface)" />
    <rect x="93" y="55" width="24" height="10" rx="2" fill="#60a5fa" opacity="0.9" />
    <text x="105" y="63" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">DOCX</text>
  </svg>
);

export default function BlogProductGuide({ post, enabled }: BlogProductGuideProps) {
  if (!enabled) {
    return null;
  }

  const locale = post.locale;
  const content = translations[locale] || translations["pt-BR"];
  const introText = getIntroText(post.articleId, locale);

  const steps = [
    {
      title: content.steps[0].title,
      description: content.steps[0].description,
      illustration: <Step1Illustration />
    },
    {
      title: content.steps[1].title,
      description: content.steps[1].description,
      illustration: <Step2Illustration />
    },
    {
      title: content.steps[2].title,
      description: content.steps[2].description,
      illustration: <Step3Illustration />
    },
    {
      title: content.steps[3].title,
      description: content.steps[3].description,
      illustration: <Step4Illustration />
    },
    {
      title: content.steps[4].title,
      description: content.steps[4].description,
      illustration: <Step5Illustration />
    }
  ];

  return (
    <Link
      href="/canvas"
      className="group block my-10 rounded-2xl border border-border bg-muted/40 p-6 md:p-8 shadow-sm transition hover:shadow-md hover:border-primary/30 hover:scale-[1.01] active:scale-[0.99] duration-200"
    >
      <div className="space-y-2 mb-8">
        <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition duration-200">
          {content.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {introText}
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col gap-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm hover:shadow transition duration-200">
            <div className="w-full shrink-0">
              {step.illustration}
            </div>
            <div className="space-y-1.5 flex-1">
              <h4 className="flex items-center gap-1.5 font-bold text-foreground text-sm leading-snug">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>{step.title}</span>
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-border/60 pt-6 flex justify-between items-center">
        <span
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline underline-offset-4"
        >
          <span>{content.button}</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
