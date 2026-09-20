import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "long-experience-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-resumir-muita-experiencia-no-curriculo",
      primaryTopicId: "curriculo-senior",
      status: "published",
      title: "Como resumir muita experiência no currículo",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/long-experience-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/long-experience-resume/cover-square.webp",
        coverAlt: "Como resumir muita experiência no currículo",
      },
      description:
        "Aprenda como resumir 20 ou 30 anos de experiência no currículo com matriz de relevância, exemplos editáveis, carreira antiga agrupada e foco na vaga.",
      excerpt:
        "Um método prático para reduzir currículo longo sem perder evidências importantes, sem inventar resultados e sem repetir toda a carreira.",
      category: "Profissionais 50+",
      cluster: "profissionais-50-plus",
      searchIntent: "informational",
      primaryQuestion: "Como resumir muita experiência no currículo?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "como resumir muita experiência no currículo",
        secondaryKeywords: [
          "currículo com 20 anos de experiência",
          "quantas experiências colocar no currículo",
          "currículo muito longo",
          "currículo profissional sênior",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "older-worker-resume", "ats-resume-basics"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para resumir muita experiência no currículo, escolha primeiro a vaga-alvo, detalhe os cargos recentes e mais relevantes, agrupe experiências antigas e corte atividades repetidas. O currículo deve mostrar progressão e evidências verdadeiras, sem transformar 20 ou 30 anos de carreira em uma lista cronológica interminável.",
      tags: [
        "como resumir muita experiência no currículo",
        "currículo com 20 anos de experiência",
        "currículo sênior",
        "experiência profissional",
      ],
      keyTakeaways: [
        "Use relevância, recência e prova como filtros antes de cortar qualquer experiência.",
        "Detalhe o que conversa com a vaga e resuma o que apenas repete a mesma função em outro lugar.",
        "Agrupar cargos antigos é melhor do que apagar uma parte importante da trajetória sem contexto.",
      ],
      faq: [
        {
          question: "Quantas experiências colocar no currículo?",
          answer:
            "Coloque as experiências que ajudam a vaga. Em trajetórias longas, detalhe as mais recentes ou relevantes e agrupe as antigas em uma seção resumida de trajetória anterior.",
        },
        {
          question: "Posso tirar empregos antigos do currículo?",
          answer:
            "Pode resumir ou remover detalhes antigos quando eles não ajudam a vaga. Evite alterar datas ou criar uma narrativa enganosa; o objetivo é dar foco, não esconder fatos importantes.",
        },
        {
          question: "Como resumir 30 anos em duas páginas?",
          answer:
            "Reserve mais espaço para os últimos cargos relevantes, transforme repetições em competências consolidadas e use uma seção curta para experiência anterior com cargos, áreas e períodos aproximados.",
        },
        {
          question: "Devo colocar todos os resultados que tive?",
          answer:
            "Não. Coloque resultados que sejam verdadeiros, explicáveis e relacionados à vaga. Se não houver número confiável, use evidências de processo, escopo, ambiente ou responsabilidade.",
        },
      ],
      sources: [
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "5 dicas de como escrever sua experiência profissional no currículo",
          publisher: "FECAP",
          url: "https://blog.fecap.br/experiencia-profissional/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Saiba como escrever um bom CV profissional",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/cv",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como criar um currículo para um profissional muito experiente",
          publisher: "Catho",
          url: "https://www.catho.com.br/carreira-sucesso/6-dicas-para-profissionais-experientes-estruturarem-um-curriculo/",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
