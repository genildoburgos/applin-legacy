import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "usajobs-federal-resume",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "usajobs-federal-resume",
      title: "USAJobs Federal Resume: The Two-Page Rule and Exceptions",
      description:
        "Build a USAJOBS federal resume with current page-limit guidance, announcement-aligned evidence, dates, hours per week and required details.",
      excerpt:
        "A current, source-based guide to the standard two-page rule and long-form exceptions for federal applications.",
      category: "US federal jobs",
      cluster: "plataformas-recrutamento",
      primaryQuestion: "What belongs in a current USAJOBS federal resume?",
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      primaryKeyword: "USAJobs federal resume",
      secondaryKeywords: [
        "federal resume two pages",
        "USAJobs resume requirements",
        "what to include federal resume",
        "federal resume example",
      ],
      priority: "B",
      parentPillarId: "ats-resume-basics",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d568105a47acf88caf4c9e3",
      heroAnswer:
        "For most USAJOBS applications, use the official two-page limit and show how you meet the announcement. Read the specific posting because some federal jobs require a long-form resume. Include employer, title, dates, hours per week and relevant evidence without sensitive personal data.",
      tags: ["USAJOBS resume", "federal resume", "government jobs"],
      keyTakeaways: [
        "The announcement controls the document requirements.",
        "Include dates, hours per week and relevant duties.",
        "The two-page rule has documented exceptions.",
      ],
      faq: [
        {
          question: "Is every federal resume limited to two pages?",
          answer:
            "The current USAJOBS guidance sets a two-page limit for the standard resume, but its help pages also say some announcements require a long-form resume. Read the posting.",
        },
        {
          question: "What hours should I include?",
          answer:
            "Include the number of hours worked per week for each relevant role when the federal guidance or announcement asks for it.",
        },
        {
          question: "Should I include my Social Security number?",
          answer:
            "No. USAJOBS guidance lists SSNs, photos and unrelated personal information among details to leave out.",
        },
      ],
      sources: [
        {
          title: "How do I write a resume for a federal job?",
          publisher: "USAJOBS Help Center",
          url: "https://help.usajobs.gov/faq/application/documents/resume/what-to-include",
          accessedAt: "2026-08-11",
        },
        {
          title: "What documents do I need to provide?",
          publisher: "USAJOBS Help Center",
          url: "https://help.usajobs.gov/faq/application/documents",
          accessedAt: "2026-08-11",
        },
        {
          title: "How is finding a government job different?",
          publisher: "USAJOBS Help Center",
          url: "https://help.usajobs.gov/working-in-government/appointments/difference-from-private-sector",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
