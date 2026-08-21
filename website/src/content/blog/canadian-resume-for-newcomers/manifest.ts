import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "canadian-resume-for-newcomers",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "canadian-resume-for-newcomers",
      title: "Canadian Resume for Newcomers: Translate Experience Clearly",
      description:
        "Write a concise Canadian resume for newcomers that explains international experience, credentials, language and work authorisation accurately.",
      excerpt:
        "A practical guide to making international experience legible to Canadian employers without inventing local credentials or experience.",
      category: "Career",
      cluster: "carreira",
      primaryQuestion: "How should a newcomer write a resume for Canada?",
      relatedArticleIds: ["english-resume", "simple-professional-resume"],
      primaryKeyword: "Canadian resume for newcomers",
      secondaryKeywords: [
        "Canada resume format newcomer",
        "international experience Canadian resume",
        "new immigrant resume Canada",
        "Canadian style resume",
      ],
      priority: "B",
      parentPillarId: "english-resume",
      targetMarket: "CA",
      notionPageId: "3a76ad1f9d568195b7ebe72d179b5184",
      heroAnswer:
        "A Canadian newcomer resume should be concise, targeted and easy to understand. Translate unfamiliar titles and credentials, connect international work to the vacancy, state credential or work-authorisation status accurately and do not invent Canadian experience.",
      tags: ["Canadian resume", "newcomer resume", "international experience"],
      keyTakeaways: [
        "Lead with relevant experience and the target role.",
        "Explain unfamiliar credentials without overstating equivalence.",
        "Keep the document concise and follow Canadian employer instructions.",
      ],
      faq: [
        {
          question: "Should a Canadian resume include a photo?",
          answer:
            "Job Bank guidance says a photo is not the norm in Canada. Leave it out unless an employer or unusual local context explicitly asks for one.",
        },
        {
          question: "How long should a Canadian resume be?",
          answer:
            "A concise resume is usually preferred; Job Bank recommends limiting it to two pages and keeping sections focused.",
        },
        {
          question: "How do I list an international credential?",
          answer:
            "Use the accurate original credential and explain its field or level. State assessment or licensing status honestly rather than claiming a Canadian equivalent without confirmation.",
        },
      ],
      sources: [
        {
          title: "How to write a good resume",
          publisher: "Canada Job Bank",
          url: "https://www.jobbank.gc.ca/findajob/resources/write-good-resume",
          accessedAt: "2026-08-11",
        },
        {
          title: "Find a job in Canada as a newcomer",
          publisher: "Canada Job Bank",
          url: "https://www.jobbank.gc.ca/newcomers",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
