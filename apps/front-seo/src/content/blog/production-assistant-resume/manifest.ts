import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "production-assistant-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-auxiliar-de-producao",
      status: "draft",
      title: "Currículo para auxiliar de produção",
      description:
        "Organize linha, máquinas, inspeção, embalagem, abastecimento, qualidade, 5S e segurança no currículo de auxiliar de produção.",
      excerpt:
        "Apresente linha, processos, qualidade e segurança no currículo de auxiliar de produção.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para auxiliar de produção?",
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      relatedArticleIds: [
        "simple-professional-resume",
        "general-services-resume",
        "ats-resume-basics",
      ],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "O currículo de auxiliar de produção deve mostrar em que etapa da operação você atuou e quais processos realmente conhecia. Linha, máquinas, inspeção, embalagem, abastecimento, 5S, qualidade e segurança podem aparecer quando fazem parte da experiência, sem inventar volume ou produtividade.",
      tags: [
        "currículo auxiliar de produção",
        "produção industrial",
        "5S no currículo",
      ],
      faq: [
        {
          question: "Preciso ter 5S no currículo?",
          answer:
            "Inclua somente se teve contato real com a prática ou treinamento.",
        },
        {
          question: "Posso escrever sem carteira assinada?",
          answer:
            "Sim, identifique a atividade e descreva o trabalho verdadeiro.",
        },
      ],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56812d80d4e3ee2bee2c32",
        priority: "B",
        primaryKeyword: "currículo auxiliar de produção",
        secondaryKeywords: [
          "currículo produção industrial",
          "objetivo auxiliar de produção",
          "habilidades produção currículo",
          "5S no currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        {
          title: "Como fazer currículo de auxiliar de produção",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-fazer-curriculo-auxiliar-producao",
        },
        {
          title: "Exemplo de currículo para produção",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-producao",
        },
        {
          title: "Habilidades de auxiliar de produção",
          url: "https://br.indeed.com/conselho-de-carreira/desenvolvimento-de-carreira/habilidades-auxiliar-producao",
        },
      ],
    },
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-operario-produccion",
      title: "Currículum de operario de producción",
      description:
        "Prepara un currículum de operario de producción con línea, maquinaria, inspección, turnos, calidad y seguridad.",
      excerpt:
        "Una guía práctica para describir experiencia de fábrica y manufactura sin inventar métricas ni responsabilidades.",
      category: "Oficios y profesiones",
      cluster: "profissoes-oficios",
      primaryQuestion: "¿Cómo hacer un currículum de operario de producción?",
      relatedArticleIds: ["simple-professional-resume", "blue-collar-resume"],
      primaryKeyword: "currículum operario de producción",
      secondaryKeywords: [
        "CV operario fábrica",
        "habilidades producción currículum",
        "experiencia línea de producción",
        "perfil operario industrial",
      ],
      priority: "B",
      parentPillarId: "simple-professional-resume",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d56811eba7dc41626682d9e",
      heroAnswer:
        "Un currículum de operario de producción debe mostrar la línea o entorno, la maquinaria, la inspección, el embalaje, el abastecimiento, los turnos, la calidad y la seguridad que forman parte de tu experiencia.",
      tags: ["currículum producción", "operario de producción", "industria"],
      keyTakeaways: [
        "Describe el entorno y la maquinaria real.",
        "Diferencia calidad y seguridad.",
        "Usa cifras solo cuando sean comprobables.",
      ],
      faq: [
        {
          question: "¿Qué debe destacar un operario?",
          answer:
            "Línea, equipos, tareas de producción, inspección, turnos, calidad y seguridad relevantes para la oferta.",
        },
        {
          question: "¿Puedo poner una cifra de producción?",
          answer:
            "Solo si es verdadera, corresponde al periodo y puedes explicar su origen.",
        },
      ],
      sources: [
        {
          title: "Ejemplos de currículum",
          publisher: "LiveCareer España",
          url: "https://www.livecareer.es/curriculum-vitae-ejemplos",
          accessedAt: "2026-08-11",
        },
        {
          title: "Consejos para redactar un currículum",
          publisher: "CVwizard",
          url: "https://www.cvwizard.com/es",
          accessedAt: "2026-08-11",
        },
        {
          title: "Mi CV Ideal",
          publisher: "Mi CV Ideal España",
          url: "https://www.micvideal.es/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
