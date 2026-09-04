import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "receptionist-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-recepcionista",
      status: "draft",
      title: "Currículo para recepcionista",
      description: "Adapte o currículo de recepcionista para clínica, hotel, condomínio ou escritório usando canais, agenda, cadastro e sistemas reais.",
      excerpt: "Adapte experiência de recepção para clínica, hotel, condomínio ou escritório.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para recepcionista?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "administrative-assistant-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo de recepcionista fica mais claro quando mostra o contexto da recepção e os canais usados na rotina. Informe atendimento presencial, telefone ou WhatsApp, agenda, cadastro, documentos, sistemas, caixa e idiomas somente quando essas tarefas fizeram parte da sua experiência.",
      tags: ["currículo para recepcionista", "habilidades recepcionista", "atendimento"],
      faq: [{ question: "Preciso colocar foto?", answer: "Somente se a vaga pedir." }, { question: "Posso incluir WhatsApp como canal?", answer: "Sim, se você realmente atendia ou trocava informações por esse canal." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d5681708ccef54e15010c27",
        priority: "B",
        primaryKeyword: "currículo para recepcionista",
        secondaryKeywords: ["objetivo recepcionista currículo", "habilidades recepcionista", "currículo recepcionista clínica", "experiência com atendimento currículo"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Currículo para auxiliar administrativo", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-auxiliar-administrativo" },
        { title: "Habilidades de assistente administrativo", url: "https://br.indeed.com/conselho-de-carreira/desenvolvimento-de-carreira/habilidades-assistente-administrativo" },
        { title: "Create a Strong Resume", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/" },
      ],
    },
  },
});
