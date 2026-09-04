import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "doorman-access-controller-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-porteiro",
      status: "draft",
      title: "Currículo para porteiro ou controlador de acesso",
      description: "Diferencie porteiro, controlador de acesso e vigilante no currículo, destacando cadastro, ocorrências, atendimento e escalas reais.",
      excerpt: "Diferencie portaria e controle de acesso com tarefas reais de cadastro, atendimento e ocorrências.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para porteiro ou controlador de acesso?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "general-services-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo deve deixar claro se sua experiência é como porteiro, controlador de acesso ou outra função de segurança. Descreva cadastro de visitantes, controle de entrada e saída, livro de ocorrências, atendimento, rondas, CFTV e escalas somente quando essas atividades fizeram parte da sua rotina.",
      tags: ["currículo para porteiro", "controlador de acesso", "experiência em portaria"],
      faq: [{ question: "Porteiro e controlador de acesso são o mesmo cargo?", answer: "Use o nome da vaga e explique as tarefas que realmente executou, sem atribuir uma função que não corresponde à experiência." }, { question: "Como escrever experiência informal?", answer: "Identifique o contexto e descreva as tarefas verdadeiras sem expor dados pessoais." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56814eb49dd54ffbe9321b",
        priority: "B",
        primaryKeyword: "currículo para porteiro",
        secondaryKeywords: ["currículo controlador de acesso", "objetivo profissional porteiro", "habilidades de porteiro", "experiência em portaria currículo"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Funções do controlador de acesso", url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/o-que-faz-controlador-acesso" },
        { title: "Habilidades de porteiro", url: "https://br.indeed.com/conselho-de-carreira/desenvolvimento-de-carreira/habilidades-porteiro-sucesso" },
        { title: "Carta de apresentação para porteiro", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/carta-apresentacao-porteiro" },
      ],
    },
  },
});
