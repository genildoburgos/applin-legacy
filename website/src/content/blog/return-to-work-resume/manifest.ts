import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "return-to-work-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-voltar-ao-mercado-de-trabalho",
      status: "published",
      title: "Currículo para voltar ao mercado de trabalho",
      media: {
        coverHorizontal:
          "/images/blog/articles/return-to-work-resume/cover-horizontal.webp",
        coverSquare:
          "/images/blog/articles/return-to-work-resume/cover-square.webp",
        coverAlt: "Currículo para voltar ao mercado de trabalho",
      },
      description:
        "Veja como montar um currículo para voltar ao mercado de trabalho depois de anos parado, com exemplos para pausa, cursos, trabalho informal e resumo profissional.",
      excerpt:
        "Um guia respeitoso para organizar experiência anterior, atualização recente e lacunas no currículo sem expor detalhes íntimos nem inventar histórico.",
      category: "Retorno ao mercado",
      cluster: "retorno-mercado",
      searchIntent: "informational",
      primaryQuestion:
        "Como fazer um currículo para voltar ao mercado de trabalho?",
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f-9d56-8188-b8df-f273e1de2a12",
        priority: "A",
        primaryKeyword: "currículo para voltar ao mercado de trabalho",
        secondaryKeywords: [
          "voltar a trabalhar depois de anos",
          "currículo após pausa na carreira",
          "recolocação depois de muito tempo",
          "retorno ao mercado de trabalho",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: [
        "career-change-resume",
        "simple-professional-resume",
        "older-worker-resume",
        "career-gap-resume",
        "self-employed-resume",
        "informal-work-resume",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo para voltar ao mercado de trabalho deve mostrar a experiência anterior relevante, o que você fez para se atualizar e qual função busca agora. A pausa pode ser explicada de forma breve e honesta, sem expor detalhes íntimos, e sem preencher o período com cargos, datas ou resultados inventados.",
      tags: [
        "currículo para voltar ao mercado de trabalho",
        "pausa na carreira",
        "lacuna no currículo",
        "recolocação profissional",
      ],
      keyTakeaways: [
        "Explique a pausa com sobriedade quando ela precisar de contexto, sem transformar o currículo em justificativa.",
        "Cursos, freelances, voluntariado, cuidado familiar e trabalho informal podem entrar quando forem relevantes e verdadeiros.",
        "O resumo profissional deve apontar para a função atual desejada, não apenas para o motivo do afastamento.",
      ],
      faq: [
        {
          question: "Como explicar anos parado no currículo?",
          answer:
            "Use uma linha objetiva ou uma seção curta quando a pausa for longa e relevante. Informe o período e, se houver, cursos, projetos, cuidado familiar, trabalho informal ou voluntariado relacionados ao retorno.",
        },
        {
          question: "Preciso contar detalhes pessoais da pausa?",
          answer:
            "Não. O currículo pode ser honesto sem expor informações íntimas. Explique apenas o suficiente para dar contexto profissional e mostrar disponibilidade para retornar.",
        },
        {
          question: "Trabalho informal durante a pausa pode entrar?",
          answer:
            "Sim, quando for verdadeiro e relacionado à vaga. Descreva como autônomo, freelancer, apoio familiar, prestação de serviço ou projeto, com atividades concretas e período aproximado.",
        },
        {
          question: "Currículo de retorno deve usar formato funcional?",
          answer:
            "Pode usar um resumo e uma seção de habilidades com mais destaque, mas ainda é importante manter histórico, períodos e experiências claras para não parecer que o currículo está escondendo informação.",
        },
      ],
      sources: [
        {
          title:
            "5 formas de explicar um período sem trabalho no seu currículo",
          publisher: "Robert Half Brasil",
          url: "https://www.roberthalf.com/br/pt/insights/carreira/5-formas-de-explicar-um-periodo-sem-trabalho-no-seu-curriculo",
          accessedAt: "2026-07-24",
        },
        {
          title:
            "Lacuna no currículo? Saiba como a transformar em um diferencial",
          publisher: "Catho",
          url: "https://www.catho.com.br/carreira-sucesso/lacuna-no-curriculo/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como explicar uma lacuna em seu currículo",
          publisher: "Harvard Business Review",
          url: "https://hbr.org/2023/06/how-to-explain-a-gap-in-your-resume?language=pt",
          accessedAt: "2026-07-24",
        },
      ],
    },
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-volver-al-mercado-laboral",
      title: "Currículum para volver a trabajar después de varios años",
      description:
        "Prepara un currículum para volver al mercado laboral con experiencia anterior, actualización reciente y una explicación breve de la pausa.",
      excerpt:
        "Una guía respetuosa para regresar al empleo sin inventar actividad ni exponer detalles privados.",
      category: "Reincorporación laboral",
      cluster: "retorno-mercado",
      primaryQuestion:
        "¿Cómo hacer un currículum para volver al mercado laboral?",
      relatedArticleIds: [
        "career-gap-resume",
        "self-employed-resume",
        "simple-professional-resume",
      ],
      primaryKeyword: "currículum para volver al mercado laboral",
      secondaryKeywords: [
        "CV después de años sin trabajar",
        "reincorporación laboral currículum",
        "volver a trabajar currículum",
        "pausa profesional CV",
      ],
      priority: "A",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d56815c99cff8a01c7ccd11",
      heroAnswer:
        "Un currículum para volver al mercado laboral debe conectar experiencia previa, actualización reciente y disponibilidad actual. Explica la pausa con brevedad y presenta solo actividad real.",
      tags: [
        "volver al mercado laboral",
        "pausa profesional",
        "reincorporación",
      ],
      keyTakeaways: [
        "El objetivo actual debe aparecer arriba.",
        "La pausa puede explicarse sin detalles íntimos.",
        "La actividad del periodo debe ser real.",
      ],
      faq: [
        {
          question: "¿Cómo explico años sin trabajar?",
          answer:
            "Usa una línea breve con el contexto necesario y centra el documento en experiencia transferible y preparación actual.",
        },
        {
          question: "¿El trabajo informal puede aparecer?",
          answer:
            "Sí, si fue real y relevante. Descríbelo como actividad independiente o servicio prestado.",
        },
      ],
      sources: [
        {
          title: "Volver al mercado laboral",
          publisher: "Andalucía Formación",
          url: "https://andaluciaformacion.net/?p=839",
          accessedAt: "2026-08-11",
        },
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history",
          accessedAt: "2026-08-11",
        },
        {
          title: "Cómo encontrar trabajo después de un periodo largo",
          publisher: "Elena Arnaiz",
          url: "https://elenaarnaiz.es/como-encontrar-trabajo/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
