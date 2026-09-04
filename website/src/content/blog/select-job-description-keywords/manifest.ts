import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "select-job-description-keywords",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-escolher-palavras-chave-da-vaga",
      status: "draft",
      title: "Escolha palavras-chave da vaga sem copiar tudo",
      description:
        "Aprenda a separar requisitos, atividades, ferramentas e comportamentos da vaga para adaptar o currículo com honestidade.",
      excerpt:
        "Separe requisitos, atividades e ferramentas para adaptar o currículo sem copiar a vaga.",
      category: "Palavras-chave",
      cluster: "palavras-chave",
      searchIntent: "informational",
      primaryQuestion:
        "Como escolher palavras-chave da vaga para adaptar o currículo?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: [
        "ats-resume-basics",
        "ai-resume-writing",
        "simple-professional-resume",
      ],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Comece separando na descrição da vaga os requisitos, as atividades, as ferramentas e os comportamentos pedidos. Depois compare cada termo com sua experiência real e use apenas o que consegue demonstrar. Adaptar o currículo não significa copiar a vaga nem repetir palavras artificialmente.",
      tags: [
        "palavras-chave para currículo",
        "adaptar currículo para vaga",
        "palavras-chave ATS",
      ],
      faq: [
        {
          question: "Devo copiar exatamente as palavras da vaga?",
          answer:
            "Somente quando elas descrevem uma experiência real e cabem naturalmente no currículo.",
        },
        {
          question: "O que fazer com uma ferramenta que nunca usei?",
          answer:
            "Deixe fora ou indique apenas uma experiência transferível verdadeira; não declare domínio.",
        },
      ],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56812bb70af5a8533b386a",
        priority: "B",
        primaryKeyword: "palavras-chave para currículo",
        secondaryKeywords: [
          "como adaptar currículo para vaga",
          "palavras-chave ATS",
          "keyword stuffing currículo",
          "requisitos da vaga currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "ats-resume-basics",
        targetMarket: "BR",
      },
      sources: [
        {
          title: "Talent Matching",
          url: "https://support.greenhouse.io/hc/en-us/articles/41396009937307-Talent-Matching",
        },
        {
          title: "Create a Strong Resume",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        },
        {
          title: "Habilidades para currículo",
          url: "https://vagas.solides.com.br/blog/habilidades-para-curriculo/",
        },
      ],
    },
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "tailor-resume-to-job-description",
      title: "How to Tailor a Resume Without Keyword Stuffing",
      description:
        "Tailor a resume to a job description by mapping requirements to truthful experience and using keywords naturally in context.",
      excerpt:
        "A practical method for prioritising relevant evidence without copying the job description or inventing skills.",
      category: "Keywords",
      cluster: "palavras-chave",
      primaryQuestion: "How do you tailor a resume without keyword stuffing?",
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      primaryKeyword: "tailor resume to job description",
      secondaryKeywords: [
        "resume keywords",
        "match resume to job description",
        "resume keyword stuffing",
      ],
      priority: "A",
      parentPillarId: "ats-resume-basics",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d5681b4b8e0f4b8a3cc9546",
      heroAnswer:
        "Tailoring a resume means selecting and explaining experience that matches a job description, not repeating every keyword. Map requirements to facts you can prove, use employer wording when accurate and leave out tools, skills or results you have not used.",
      tags: ["resume keywords", "tailored resume", "ATS resume"],
      keyTakeaways: [
        "Map requirements to real evidence.",
        "Use keywords inside clear sentences.",
        "Read the final document for human credibility.",
      ],
      faq: [
        {
          question: "Should I copy the job description into my resume?",
          answer:
            "No. Use accurate terms from the posting inside bullets that explain your real work. Copying creates repetition without evidence.",
        },
        {
          question: "Can I use a keyword I learned in a course?",
          answer:
            "Yes, label the level honestly as coursework or training rather than presenting it as professional experience.",
        },
        {
          question: "How many keywords should a resume contain?",
          answer:
            "There is no useful universal number. Include the relevant terms your experience supports and remove repetition that hurts readability.",
        },
      ],
      sources: [
        {
          title: "Create a Strong Resume",
          publisher: "Harvard FAS",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-08-11",
        },
        {
          title: "How to Tailor Your Resume",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/tailoring-your-resume",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
