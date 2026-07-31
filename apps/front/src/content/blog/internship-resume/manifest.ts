import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "internship-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-estagio-como-fazer",
      status: "published",
      title: "Currículo para estágio: como fazer sem experiência com exemplos",
      media: {
        coverHorizontal: "/images/blog/articles/internship-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/internship-resume/cover-square.webp",
        coverAlt: "Currículo para estágio: como fazer sem experiência com exemplos",
      },
      description:
        "Guia completo para estudantes universitários e técnicos montarem um currículo para estágio focado em potencial, projetos e formação.",
      excerpt:
        "Como transformar atividades acadêmicas, trabalhos em grupo e cursos em destaques profissionais no currículo de estágio.",
      category: "Carreira & Nichos",
      cluster: "carreira",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para estágio de faculdade?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo para estagio",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/curriculo-para-estagio",
      recommendedOn: ["/curriculo-para-estagio"],
      persona: "estagio",
      relatedArticleIds: ["simple-professional-resume", "first-job-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "No currículo para estágio, coloque sua formação acadêmica e ano de conclusão em destaque no topo, inclua um objetivo direto para a área pretendida e valorize projetos acadêmicos, Empresa Júnior e cursos livres.",
      tags: ["currículo estágio", "estágio faculdade", "primeiro estágio", "universitário"],
      keyTakeaways: [
        "Destaque o ano e semestre de previsão de formatura na seção de educação.",
        "Inclua trabalhos relevantes da faculdade e participação em entidades estudantis.",
        "Mantenha o currículo objetivo e compacto em 1 página.",
      ],
      faq: [
        {
          question: "Recrutadores de estágio exigem experiência profissional?",
          answer:
            "Não. Programas de estágio buscam perfil proativo, capacidade de aprendizado e alinhamento acadêmico com a vaga.",
        },
      ],
      sources: [
        {
          title: "Lei nº 11.788, de 25 de setembro de 2008",
          publisher: "Presidência da República",
          url: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm",
          accessedAt: "2026-07-24",
        },
        {
          title: "Veja dicas e boas práticas para o seu currículo na Gupy",
          publisher: "Gupy",
          url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
