import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "internship-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-estagio-como-fazer",
      primaryTopicId: "curriculo-estagio",
      status: "published",
      title: "Currículo para estágio: como fazer sem experiência com exemplos",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/internship-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/internship-resume/cover-square.webp",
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
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "estagio",
      relatedArticleIds: ["simple-professional-resume", "first-job-resume", "gupy-resume-screening"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "12 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "No currículo para estágio, coloque sua formação acadêmica e ano de conclusão em destaque no topo, inclua um objetivo direto para a área pretendida e valorize projetos acadêmicos, Empresa Júnior e cursos livres.",
      tags: ["currículo estágio", "estágio faculdade", "primeiro estágio", "universitário"],
      keyTakeaways: [
        "Destaque o ano e semestre de previsão de formatura na seção de educação.",
        "Inclua trabalhos relevantes da faculdade e participação em entidades estudantis.",
        "Mantenha o currículo objetivo e compacto em 1 página.",
        "Descreva projetos acadêmicos com verbo de ação, ferramenta utilizada e resultado observável.",
        "Preencha todos os campos da plataforma de candidatura, não dependa apenas do PDF.",
      ],
      faq: [
        {
          question: "Recrutadores de estágio exigem experiência profissional?",
          answer:
            "Não. Programas de estágio buscam perfil proativo, capacidade de aprendizado e alinhamento acadêmico com a vaga.",
        },
        {
          question: "Posso colocar projetos da faculdade como experiência?",
          answer:
            "Sim, em uma seção de Projetos Acadêmicos. Descreva objetivo, ferramenta usada e resultado. Não misture com Experiência Profissional formal.",
        },
        {
          question: "Qual a diferença entre currículo de estágio e de primeiro emprego?",
          answer:
            "O de estágio prioriza formação acadêmica, projetos da faculdade e ferramentas do curso. O de primeiro emprego foca mais em cursos livres, vivências gerais e disponibilidade.",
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
