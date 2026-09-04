import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "describe-actual-job-duties",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-descrever-atividades-no-curriculo",
      status: "draft",
      title: "Seu cargo diz pouco? Descreva o que realmente fazia",
      description: "Aprenda a transformar um cargo genérico em uma descrição clara de tarefas, contexto e evidências verdadeiras no currículo.",
      excerpt: "Aprenda a explicar tarefas de cargos genéricos com contexto e evidências verdadeiras.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como descrever atividades no currículo quando o cargo é genérico?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "informal-work-resume", "self-employed-resume"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "Quando o nome do cargo é genérico, descreva a função com tarefas, contexto, ferramentas, público, frequência e escopo que você consegue comprovar. O objetivo não é trocar o cargo registrado nem aumentar sua senioridade, mas ajudar o recrutador a entender o trabalho que você realmente fazia.",
      tags: ["atividades desenvolvidas currículo", "experiência profissional", "cargo genérico"],
      faq: [{ question: "Posso explicar um cargo registrado diferente da função?", answer: "Sim. Mantenha o cargo oficial e use os bullets para explicar as tarefas reais, sem inventar um novo título." }, { question: "Como falar disso em entrevista?", answer: "Explique o cargo, as tarefas executadas e o contexto em que cada responsabilidade aparecia." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d568191900ecf50e37a325e",
        priority: "A",
        primaryKeyword: "como descrever atividades no currículo",
        secondaryKeywords: ["atividades desenvolvidas currículo", "descrição experiência profissional", "o que colocar na experiência", "cargo registrado diferente da função"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Experiência profissional", url: "https://www.livecareer.com.br/curriculo/experiencia-profissional" },
        { title: "Create a Strong Resume", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/" },
        { title: "Como descrever atividades desenvolvidas no currículo", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-descrever-atividades-desenvolvidas-curriculo" },
      ],
    },
  },
});
