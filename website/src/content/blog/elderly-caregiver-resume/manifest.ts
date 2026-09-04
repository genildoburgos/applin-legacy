import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "elderly-caregiver-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-cuidador-de-idosos",
      status: "draft",
      title: "Currículo para cuidador de idosos",
      description: "Apresente rotina, mobilidade, acompanhamento, formação, referências e limites de atuação no currículo de cuidador de idosos.",
      excerpt: "Mostre rotina, formação e referências de cuidador sem confundir cuidado cotidiano com atribuição clínica.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para cuidador de idosos?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "informal-work-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo de cuidador de idosos deve apresentar as rotinas e responsabilidades que você realmente exerceu, como companhia, mobilidade, alimentação e acompanhamento. Diferencie cuidado cotidiano de atribuições clínicas, informe cursos verdadeiros e trate referências e experiência informal com clareza.",
      tags: ["currículo cuidador de idosos", "experiência cuidador informal", "habilidades cuidador"],
      faq: [{ question: "Posso colocar experiência informal?", answer: "Sim, explicando o contexto e as tarefas sem revelar informações privadas." }, { question: "Preciso ter curso?", answer: "Informe a exigência da vaga e seus cursos reais; não crie certificações." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56819f846cd6e5aa77677b",
        priority: "B",
        primaryKeyword: "currículo cuidador de idosos",
        secondaryKeywords: ["objetivo cuidador de idosos", "habilidades cuidador currículo", "experiência cuidador informal", "referências cuidador idosos"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Como fazer currículo de cuidador de idosos", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-fazer-curriculo-cuidador-idosos" },
        { title: "Experiência profissional", url: "https://www.livecareer.com.br/curriculo/experiencia-profissional" },
        { title: "Create a Strong Resume", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/" },
      ],
    },
  },
});
