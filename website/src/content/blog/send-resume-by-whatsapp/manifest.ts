import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "send-resume-by-whatsapp",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-enviar-curriculo-pelo-whatsapp",
      status: "draft",
      title: "Como enviar currículo pelo WhatsApp",
      description: "Veja como preparar a mensagem, o nome do arquivo, o horário e o anexo ao enviar currículo pelo WhatsApp.",
      excerpt: "Prepare mensagem, anexo, nome do arquivo e horário para enviar currículo pelo celular.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como enviar currículo pelo WhatsApp?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "pdf-vs-word-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "Para enviar o currículo pelo WhatsApp, confirme a vaga, escreva uma mensagem curta de apresentação, anexe o arquivo correto e use um nome fácil de identificar. Envie em horário adequado, revise o destinatário e evite compartilhar dados pessoais além do necessário.",
      tags: ["como enviar currículo pelo WhatsApp", "mensagem para currículo", "currículo pelo celular"],
      faq: [{ question: "É melhor mandar PDF ou Word?", answer: "Siga a instrução da vaga; se nada for informado, escolha um arquivo legível que abra bem no celular." }, { question: "Devo mandar mensagem fora do horário comercial?", answer: "Se não houver urgência, prefira um horário comercial para reduzir a chance de a mensagem se perder." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56818e8f7ee422d5addb75",
        priority: "A",
        primaryKeyword: "como enviar currículo pelo WhatsApp",
        secondaryKeywords: ["mensagem para enviar currículo WhatsApp", "nome arquivo currículo", "pedir emprego WhatsApp", "enviar currículo pelo celular"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Textos prontos para enviar currículo pelo WhatsApp", url: "https://www.livecareer.com.br/curriculo/textos-prontos-enviar-curriculo-whatsapp" },
        { title: "Como pedir emprego pelo WhatsApp", url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/como-pedir-emprego-whatsapp" },
        { title: "Como fazer currículo pelo celular", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-fazer-curriculo-celular" },
      ],
    },
  },
});
