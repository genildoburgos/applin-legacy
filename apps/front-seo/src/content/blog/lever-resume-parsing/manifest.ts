import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "lever-resume-parsing",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "lever-resume-parsing",
      title: "Lever Resume Parsing: Fields and Formatting",
      description:
        "Make a Lever-hosted application easier to parse with readable text, standard sections and a manual check of extracted fields.",
      excerpt:
        "A factual guide to Lever's supported resume files, extracted fields and common troubleshooting steps.",
      category: "Recruiting platforms",
      cluster: "plataformas-recrutamento",
      primaryQuestion: "How does Lever resume parsing work?",
      relatedArticleIds: ["ats-resume-basics", "greenhouse-resume-parsing"],
      primaryKeyword: "Lever resume parsing",
      secondaryKeywords: [
        "Lever ATS resume format",
        "resume parser Lever",
        "Lever resume not parsing",
        "Lever application resume",
      ],
      priority: "C",
      parentPillarId: "ats-resume-basics",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d5681a5add1fb11c8a58adf",
      heroAnswer:
        "Lever extracts readable information such as name, organisation and contact details from supported resume files. Use a text-based DOCX or selectable-text PDF, avoid image-only layouts and verify the profile fields after upload.",
      tags: ["Lever parsing", "ATS resume", "resume format"],
      keyTakeaways: [
        "Use selectable text in a supported file type.",
        "Keep contact details and headings easy to identify.",
        "Manual verification remains important after parsing.",
      ],
      faq: [
        {
          question: "Can Lever parse a scanned resume?",
          answer:
            "Lever's help guidance says image files are not parseable as text. Use a text-based PDF or DOCX when the employer allows it.",
        },
        {
          question: "What does Lever extract?",
          answer:
            "The parser can populate information such as name, organisation, contact details and work history in the candidate profile.",
        },
        {
          question: "What if a field is missing?",
          answer:
            "Enter it manually when the application permits and follow the employer's instructions. Do not assume the parser will infer missing information.",
        },
      ],
      sources: [
        {
          title: "Understanding Resume Parsing",
          publisher: "Lever Help Center",
          url: "https://help.lever.co/hc/en-us/articles/20087345054749-Understanding-resume-parsing",
          accessedAt: "2026-08-11",
        },
        {
          title: "Unsuccessful resume parse",
          publisher: "Greenhouse Support",
          url: "https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
