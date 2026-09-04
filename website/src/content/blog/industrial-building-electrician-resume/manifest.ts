import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "industrial-building-electrician-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-eletricista-industrial-predial",
      status: "draft",
      title: "Eletricista industrial ou predial: o que muda no currículo",
      description: "Compare como apresentar experiência, equipamentos, rotinas e certificações de eletricistas industriais e prediais sem criar informações.",
      excerpt: "Compare ambientes prediais e industriais para destacar experiência elétrica verdadeira.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "O que muda no currículo de um eletricista industrial ou predial?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["electrician-resume", "simple-professional-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo deve separar o ambiente de atuação, os equipamentos, as rotinas de manutenção e os cursos que realmente fazem parte da trajetória. A versão industrial pode destacar painéis, máquinas e comandos; a predial pode enfatizar instalações e manutenção de edifícios, sempre conforme a experiência comprovável.",
      tags: ["currículo eletricista industrial", "currículo eletricista predial", "manutenção elétrica"],
      faq: [{ question: "Preciso colocar NR-10?", answer: "Somente se você fez o curso; informe instituição e ano quando puder comprovar." }, { question: "Como incluir experiência informal?", answer: "Identifique a atuação autônoma e descreva serviços e ambiente sem inventar clientes ou quantidade." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d568163ab30ffa5d3e7b3c6",
        priority: "B",
        primaryKeyword: "currículo eletricista industrial",
        secondaryKeywords: ["currículo eletricista predial", "habilidades eletricista industrial", "manutenção elétrica currículo", "objetivo eletricista industrial"],
        contentRole: "satellite",
        parentPillarId: "electrician-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Exemplo de currículo para eletricista", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/exemplo-curriculo-eletricista" },
        { title: "Currículo de eletricista", url: "https://zety.com/br/blog/curriculo-eletricista" },
        { title: "Currículo de eletricista", url: "https://www.livecareer.com.br/exemplos-de-curriculo/eletricista" },
      ],
    },
  },
});
