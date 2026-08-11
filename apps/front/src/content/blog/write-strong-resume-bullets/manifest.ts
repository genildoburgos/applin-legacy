import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "write-strong-resume-bullets",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-descrever-experiencia-profissional",
      status: "draft",
      title: "Transforme tarefas do dia a dia em frases fortes",
      description: "Use ação, processo, ferramenta, contexto e resultado real para reescrever frases vagas de experiência profissional no currículo.",
      excerpt: "Transforme tarefas vagas em frases claras usando ação, processo e contexto.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como escrever frases fortes para a experiência profissional no currículo?",
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      relatedArticleIds: ["simple-professional-resume", "describe-actual-job-duties", "resume-results-without-numbers"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "Uma frase forte de experiência começa com uma ação específica e acrescenta o processo ou ferramenta, o contexto e uma evidência real quando existir. Reescreva tarefas vagas sem aumentar responsabilidade, inventar resultados ou repetir palavras-chave que não correspondem à sua trajetória.",
      tags: ["frases para experiência profissional", "verbos para currículo", "antes e depois currículo"],
      faq: [{ question: "Preciso usar verbos diferentes em todos os bullets?", answer: "Não. Prefira precisão a variedade artificial e use o verbo que descreve a tarefa." }, { question: "Quantos bullets usar?", answer: "Use os suficientes para explicar a experiência relevante, dando mais espaço ao trabalho recente ou próximo da vaga." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d568169b020d356bfac5b87",
        priority: "A",
        primaryKeyword: "frases para experiência profissional no currículo",
        secondaryKeywords: ["como escrever experiência profissional", "verbos para currículo", "exemplos atividades currículo", "antes e depois currículo"],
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
