import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "greenhouse-resume-parsing",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "greenhouse-resume-parsing",
      title: "Greenhouse Resume Parsing: How to Avoid Common Import Problems",
      description:
        "Prepare a readable resume for Greenhouse applications and verify parsed fields instead of assuming every detail was imported correctly.",
      excerpt:
        "What Greenhouse parsing can do, why imports fail and how to check the application fields before submitting.",
      category: "Recruiting platforms",
      cluster: "plataformas-recrutamento",
      primaryQuestion:
        "How do you make a resume easier for Greenhouse to parse?",
      relatedArticleIds: ["ats-resume-basics", "lever-resume-parsing"],
      primaryKeyword: "Greenhouse resume parsing",
      secondaryKeywords: [
        "Greenhouse resume not parsing",
        "Greenhouse ATS resume format",
        "resume parser Greenhouse",
      ],
      priority: "C",
      parentPillarId: "ats-resume-basics",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d5681e39883f0f82cbbacb9",
      heroAnswer:
        "Use a text-based DOCX or selectable-text PDF with standard sections, simple formatting and complete dates. Greenhouse parsing can still miss fields, so compare the populated application with the original resume and correct errors manually.",
      tags: ["Greenhouse parsing", "ATS resume", "resume formatting"],
      keyTakeaways: [
        "Selectable text gives a parser something to read.",
        "Complex layouts and images can cause partial imports.",
        "Always verify parsed application fields.",
      ],
      faq: [
        {
          question: "Does Greenhouse parse every resume perfectly?",
          answer:
            "No. Official support guidance describes unsuccessful or partial parsing, so the populated fields should be checked before submission.",
        },
        {
          question: "What file is safest for Greenhouse?",
          answer:
            "Use a supported text-based DOCX or selectable-text PDF and follow the employer's upload instructions.",
        },
        {
          question: "What should I do if parsing fails?",
          answer:
            "Correct the fields manually when possible and follow the employer's application or support instructions.",
        },
      ],
      sources: [
        {
          title: "Unsuccessful resume parse",
          publisher: "Greenhouse Support",
          url: "https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse",
          accessedAt: "2026-08-11",
        },
        {
          title: "Create a Strong Resume",
          publisher: "Harvard FAS",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
