import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "career-gap-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-explicar-lacuna-no-curriculo",
      primaryTopicId: "retorno-ao-mercado",
      status: "published",
      title: "Como explicar uma lacuna no currículo sem se expor demais",
      media: {
        coverHorizontal:
          "https://cdn.applin.com.br/blog/articles/career-gap-resume/cover-horizontal.webp",
        coverSquare:
          "https://cdn.applin.com.br/blog/articles/career-gap-resume/cover-square.webp",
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
        source: "internal",        priority: "A",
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
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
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


  },
});
