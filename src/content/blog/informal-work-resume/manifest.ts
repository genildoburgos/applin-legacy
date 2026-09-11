import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "informal-work-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-colocar-trabalho-informal-no-curriculo",
      primaryTopicId: "trabalho-informal",
      status: "published",
      title: "Trabalho informal no currículo: bicos e exemplos",
      media: {
        coverHorizontal: "/images/blog/articles/informal-work-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/informal-work-resume/cover-square.webp",
        coverAlt: "Trabalho informal no currículo: bicos e exemplos",
      },
      description:
        "Aprenda a colocar bicos e trabalho informal no currículo com exemplos claros, honestos e sem carteira assinada.",
      excerpt:
        "Um guia para apresentar experiências reais sem registro no currículo com clareza, contexto e cuidado para não simular emprego formal.",
      category: "Experiência profissional",
      cluster: "experiencia-informal-autonomo",
      searchIntent: "informational",
      primaryQuestion: "Como colocar trabalho informal no currículo sem apresentar como emprego formal?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "como colocar trabalho informal no currículo",
        secondaryKeywords: [
          "bicos no currículo",
          "experiência sem carteira assinada",
          "trabalho sem registro currículo",
          "experiência não comprovada currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "autonomo",
      relatedArticleIds: [
        "self-employed-resume",
        "career-gap-resume",
        "simple-professional-resume",
        "return-to-work-resume",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-09-04",
      reviewedAt: "2026-09-04",
      readingTime: "7 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para colocar trabalho informal no currículo, descreva a experiência como ela aconteceu: tipo de serviço, período aproximado e verdadeiro, frequência, contexto, responsabilidades, habilidades usadas e referências legítimas. Não apresente trabalho sem carteira assinada como emprego formal, não invente empresa e não falsifique datas ou contratos.",
      tags: ["trabalho informal", "bicos no currículo", "experiência sem carteira assinada", "currículo profissional"],
      keyTakeaways: [
        "Experiência informal pode entrar no currículo quando é verdadeira e relevante para a vaga.",
        "O texto deve deixar claro que não houve vínculo formal, sem diminuir o valor do trabalho realizado.",
        "Referências e provas profissionais precisam ser legítimas e autorizadas.",
      ],
      faq: [
        {
          question: "Posso colocar bicos no currículo?",
          answer:
            "Pode, quando os bicos têm relação com a vaga ou demonstram responsabilidade útil. Informe tipo de serviço, período, frequência e contexto, sem transformar em emprego formal.",
        },
        {
          question: "Como colocar experiência sem carteira assinada?",
          answer:
            "Use uma entrada clara, como Trabalho informal em vendas ou Apoio em comércio familiar, com período aproximado, atividades e referência quando houver autorização.",
        },
        {
          question: "Preciso provar trabalho informal?",
          answer:
            "Nem sempre no envio inicial, mas é bom preparar referências, fotos de serviço, mensagens profissionais, recibos ou explicação detalhada caso a empresa pergunte.",
        },
        {
          question: "Trabalho informal é igual a trabalho autônomo?",
          answer:
            "Não necessariamente. Trabalho informal foca na ausência de registro ou formalização; trabalho autônomo foca na atuação independente por conta própria. Às vezes eles se sobrepõem, mas a descrição deve ser precisa.",
        },
      ],
      sources: [
        {
          title: "Pesquisa revela retrato inédito do mercado de trabalho do interior do país",
          publisher: "IBGE Agência de Notícias",
          url: "https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/25066-pesquisa-revela-retrato-inedito-do-mercado-de-trabalho-do-interior-do-pais",
          accessedAt: "2026-07-24",
        },
        {
          title: "Entenda como como colocar experiência informal no currículo",
          publisher: "EAD.com.br",
          url: "https://www.ead.com.br/blog/entenda-como-como-colocar-experiencia-informal-no-curriculo",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como colocar no currículo que trabalhei por conta própria",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/colocar-curriculo-trabalho-conta-propria",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
