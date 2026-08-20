import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "career-gap-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-explicar-lacuna-no-curriculo",
      status: "published",
      title: "Como explicar uma lacuna no currículo sem se expor demais",
      media: {
        coverHorizontal:
          "/images/blog/articles/career-gap-resume/cover-horizontal.webp",
        coverSquare:
          "/images/blog/articles/career-gap-resume/cover-square.webp",
        coverAlt: "Como explicar uma lacuna no currículo sem se expor demais",
      },
      description:
        "Veja como explicar lacuna no currículo com honestidade, brevidade e exemplos para saúde, cuidado familiar, estudos, demissão e recolocação.",
      excerpt:
        "Um guia prático para tratar períodos sem trabalhar no currículo, decidir o que escrever e preparar uma explicação segura para entrevista.",
      category: "Retorno ao mercado",
      cluster: "retorno-mercado",
      searchIntent: "informational",
      primaryQuestion:
        "Como explicar uma lacuna no currículo de forma honesta e breve?",
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f-9d56-8102-8ac4-db5999c4b950",
        priority: "A",
        primaryKeyword: "como explicar lacuna no currículo",
        secondaryKeywords: [
          "período sem trabalhar currículo",
          "buraco no currículo",
          "pausa na carreira currículo",
          "como justificar desemprego no currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      persona: "transicao",
      relatedArticleIds: [
        "self-employed-resume",
        "informal-work-resume",
        "simple-professional-resume",
        "return-to-work-resume",
        "older-worker-resume",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "7 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para explicar uma lacuna no currículo, identifique o período, diga apenas o motivo necessário e destaque o que é relevante para a vaga atual. Use uma frase curta quando a pausa afetar a leitura das datas; deixe detalhes pessoais para a entrevista e não invente cursos, projetos ou empregos para preencher espaço.",
      tags: [
        "lacuna no currículo",
        "retorno ao mercado",
        "currículo profissional",
        "entrevista",
      ],
      keyTakeaways: [
        "Nem toda pausa precisa virar experiência profissional; algumas precisam apenas de contexto breve.",
        "Problemas de saúde e cuidado familiar podem ser mencionados sem detalhes íntimos.",
        "Trabalho autônomo ou informal só deve entrar como experiência quando foi real, relevante e demonstrável.",
      ],
      faq: [
        {
          question: "Preciso colocar o motivo da lacuna no currículo?",
          answer:
            "Só quando a pausa cria dúvida importante na leitura da trajetória. Em muitos casos, basta organizar datas e preparar uma explicação curta para a entrevista.",
        },
        {
          question: "Como falar de problema de saúde no currículo?",
          answer:
            "Use uma formulação discreta, como pausa por motivo de saúde, apenas se for necessário explicar o período. Você não precisa revelar diagnóstico, tratamento ou detalhes pessoais.",
        },
        {
          question: "Posso colocar busca por recolocação como experiência?",
          answer:
            "Não trate busca por emprego como cargo. Se nesse período houve curso, voluntariado, projeto ou trabalho real, descreva apenas o que aconteceu de verdade.",
        },
        {
          question: "Trabalho informal ajuda a explicar lacuna?",
          answer:
            "Ajuda quando foi uma atividade real, relevante para a vaga e possível de explicar. Nesse caso, registre como trabalho informal ou serviço prestado, sem fingir vínculo formal.",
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
          title: "Lacuna no currículo: como explicar períodos sem trabalho",
          publisher: "Catho",
          url: "https://www.catho.com.br/carreira-sucesso/lacuna-no-curriculo/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history/",
          accessedAt: "2026-07-24",
        },
      ],
    },
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "employment-gaps-on-resume",
      title: "Employment Gaps on a Resume: Explain Them Clearly",
      description:
        "Handle employment gaps on a resume with accurate dates, brief context and relevant evidence without oversharing or inventing work.",
      excerpt:
        "A practical guide to career breaks, real activity during a gap and a concise interview explanation.",
      category: "Returning to work",
      cluster: "retorno-mercado",
      primaryQuestion: "How do you explain employment gaps on a resume?",
      relatedArticleIds: [
        "returning-to-work-after-caregiving-resume",
        "return-to-work-resume",
        "self-employed-resume",
      ],
      primaryKeyword: "employment gaps on resume",
      secondaryKeywords: [
        "career gap resume",
        "resume gap explanation",
        "career break resume",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d5681dab2a9ec4e9b5f914e",
      heroAnswer:
        "An employment gap does not need a long defence. Keep dates accurate, add brief context only when it helps the reader and focus the resume on relevant experience, learning and current availability. Private reasons can stay private; invented jobs create a bigger risk.",
      tags: ["employment gaps", "career break", "resume gaps"],
      keyTakeaways: [
        "Not every gap needs an explanation.",
        "List only real activity during the break.",
        "Prepare a short factual interview answer.",
      ],
      faq: [
        {
          question: "Do I have to explain every gap?",
          answer:
            "No. Add context when a long pause affects the timeline or when the application asks. A short gap may need no special label.",
        },
        {
          question: "Can I list job searching as experience?",
          answer:
            "No. List real courses, volunteering, projects or independent work that happened during the period.",
        },
        {
          question: "Should I mention a health reason?",
          answer:
            "Only if you choose and context is useful. A brief phrase can be honest without revealing a diagnosis or private details.",
        },
      ],
      sources: [
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history",
          accessedAt: "2026-08-11",
        },
        {
          title: "Re-entering the Workforce Resume",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/re-entering-the-workforce-resume",
          accessedAt: "2026-08-11",
        },
      ],
    }),
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "laguna-laboral-curriculum",
      title: "Cómo explicar una laguna laboral en el currículum",
      description:
        "Explica una laguna laboral en el currículum con fechas claras, contexto breve y privacidad, sin inventar empleos ni resultados.",
      excerpt:
        "Una guía para decidir qué va en el CV, la carta o la entrevista cuando hubo una pausa profesional.",
      category: "Reincorporación laboral",
      cluster: "retorno-mercado",
      primaryQuestion: "¿Cómo explicar una laguna laboral en el currículum?",
      relatedArticleIds: [
        "return-to-work-resume",
        "self-employed-resume",
        "simple-professional-resume",
      ],
      primaryKeyword: "laguna laboral currículum",
      secondaryKeywords: [
        "brecha laboral CV",
        "periodo sin trabajar currículum",
        "cómo explicar desempleo",
        "pausa profesional currículum",
      ],
      priority: "B",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d568146b34ef279142dfc0c",
      heroAnswer:
        "Una laguna laboral no necesita una defensa extensa. Mantén fechas correctas, añade contexto breve cuando facilite la lectura y concentra el currículum en experiencia, formación y disponibilidad actuales.",
      tags: ["laguna laboral", "brecha laboral", "pausa profesional"],
      keyTakeaways: [
        "No toda pausa necesita explicación.",
        "La actividad del periodo debe ser real.",
        "CV, carta y entrevista cumplen funciones distintas.",
      ],
      faq: [
        {
          question: "¿Tengo que explicar todas las lagunas?",
          answer:
            "No. Añade contexto cuando una pausa larga afecte la lectura o la convocatoria lo solicite.",
        },
        {
          question: "¿Puedo poner buscar empleo como experiencia?",
          answer:
            "No. Incluye cursos, voluntariado, proyectos o trabajo independiente reales.",
        },
      ],
      sources: [
        {
          title: "Cómo encontrar trabajo después de un periodo largo",
          publisher: "Elena Arnaiz",
          url: "https://elenaarnaiz.es/como-encontrar-trabajo/",
          accessedAt: "2026-08-11",
        },
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history",
          accessedAt: "2026-08-11",
        },
        {
          title: "Consejos para redactar un currículum",
          publisher: "CVwizard",
          url: "https://www.cvwizard.com/es",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
