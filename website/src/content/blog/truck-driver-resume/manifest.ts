import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "truck-driver-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-motorista-de-caminhao",
      status: "draft",
      title: "Currículo para motorista de caminhão",
      description: "Aprenda a organizar cargas, veículos, rotas, documentação e segurança no currículo de motorista de caminhão sem inventar experiência.",
      excerpt: "Organize caminhão, carga, documentação, checklist e segurança no currículo de motorista.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para motorista de caminhão?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["driver-resume", "simple-professional-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo de motorista de caminhão deve deixar claros o tipo de veículo, as cargas, as rotas, a documentação e os procedimentos de segurança que você realmente conhece. Categoria de CNH, EAR e MOPP só devem aparecer quando forem verdadeiros e relevantes para a vaga.",
      tags: ["currículo motorista de caminhão", "currículo caminhoneiro", "MOPP no currículo"],
      faq: [{ question: "Preciso colocar MOPP?", answer: "Somente se você concluiu o curso e ele conversa com a vaga." }, { question: "Posso informar disponibilidade?", answer: "Sim, desde que seja concreta para viagens, turnos ou região." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56813f83a9df7ab6743504",
        priority: "B",
        primaryKeyword: "currículo para motorista de caminhão",
        secondaryKeywords: ["currículo caminhoneiro", "MOPP no currículo", "motorista categoria E currículo", "experiência com cargas currículo"],
        contentRole: "satellite",
        parentPillarId: "driver-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Currículo motorista categoria D", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-motorista-categoria-d" },
        { title: "Currículo de motorista", url: "https://www.livecareer.com.br/exemplos-de-curriculo/motorista" },
        { title: "Como colocar CNH no currículo", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-colocar-cnh-curriculo" },
      ],
    },
  },
});
