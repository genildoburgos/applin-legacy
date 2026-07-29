"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { BlogLocale, BlogPost } from "@/lib/seo/blog";
import { useUtmParams } from "@/hooks/useUtmParams";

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
        description: "Recibe un análisis ATS detalhado con nota de compatibilidad y sugerencias de palabras clave.",
      },
      {
        title: "4. Revisa el conteúdo",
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


export default function BlogProductGuide({ post, enabled }: BlogProductGuideProps) {
  const { buildCanvasUrl } = useUtmParams();

  if (!enabled) {
    return null;
  }

  const locale = post.locale;
  const content = translations[locale] || translations["pt-BR"];
  const introText = getIntroText(post.articleId, locale);
  const href = buildCanvasUrl({ para: post.persona });

  return (
    <div className="my-10 space-y-6">
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-foreground">
          {content.title}
        </h3>
        <p className="text-base text-muted-foreground leading-relaxed">
          {introText}
        </p>
      </div>

      <ol className="space-y-5 list-none">
        {content.steps.map((step, index) => (
          <li key={index} className="flex gap-4 items-start">
            <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-bold text-muted-foreground">
              {index + 1}
            </span>
            <div className="space-y-0.5">
              <p className="text-base font-semibold text-foreground leading-snug">
                {step.title.replace(/^\d+\.\s*/, "")}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4 transition"
      >
        <span>{content.button}</span>
        <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
