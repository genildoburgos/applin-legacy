import { defineBlogArticle } from "../types";
import { createEnDraftTranslation, EN_DRAFT_SOURCES } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "blue-collar-resume",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "blue-collar-resume",
      title:
        "Blue-Collar Resume: Skills, Certifications and Work You Can Prove",
      description:
        "Write a blue-collar resume that shows tools, equipment, safety, certifications and hands-on work with clear, verifiable evidence.",
      excerpt:
        "A practical guide for skilled-trade and blue-collar workers who want a readable resume grounded in real work.",
      category: "Professions and trades",
      cluster: "profissoes-oficios",
      primaryQuestion: "How do you write a blue-collar resume?",
      relatedArticleIds: ["electrician-resume", "simple-professional-resume"],
      primaryKeyword: "blue collar resume",
      secondaryKeywords: [
        "blue collar resume examples",
        "skilled trades resume",
        "manual labor resume",
        "trade skills resume",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d568158a650ed45d553779e",
      heroAnswer:
        "A blue-collar resume should name the tools, equipment, environments, safety practices and responsibilities you can actually prove. Replace generic traits with observable work, tailor the trade language to the vacancy and keep licences and certifications accurate.",
      tags: ["blue collar resume", "skilled trades resume", "trade skills"],
      keyTakeaways: [
        "Describe equipment, environments and routines.",
        "Use credentials only when they are real and current.",
        "Show scope without inventing metrics.",
      ],
      faq: [
        {
          question: "Should a blue-collar resume include a summary?",
          answer:
            "A short summary can identify the trade, work environment and strongest relevant skills, especially when the target role is not obvious from the title.",
        },
        {
          question: "How do I show trade skills without numbers?",
          answer:
            "Name the equipment, process, safety routine and responsibility level you handled. Observable scope is useful even without a percentage or volume.",
        },
        {
          question: "Should I include every tool I have seen?",
          answer:
            "No. Include tools and equipment you have actually used and can discuss at the level claimed.",
        },
      ],
      sources: [
        EN_DRAFT_SOURCES.harvard,
        {
          title: "Blue-Collar Resume Tips",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/blue-collar-resume-tips",
          accessedAt: "2026-08-11",
        },
        {
          title: "Blue-Collar Worker Resume",
          publisher: "Jobseeker",
          url: "https://www.jobseeker.com/en/resume/examples/blue-collar-worker",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
