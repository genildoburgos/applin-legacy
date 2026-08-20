import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "returning-to-work-after-caregiving-resume",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "returning-to-work-after-caregiving-resume",
      title: "Resume for Returning to Work After Caregiving",
      description:
        "Create a resume after caregiving that keeps private details private while showing relevant experience, real activity and current availability.",
      excerpt:
        "A respectful guide to explaining a caregiving gap and reconnecting earlier experience to the role you want now.",
      category: "Returning to work",
      cluster: "retorno-mercado",
      primaryQuestion: "How do you write a resume after caregiving?",
      relatedArticleIds: ["return-to-work-resume", "career-gap-resume"],
      primaryKeyword: "returning to work after caregiving resume",
      secondaryKeywords: [
        "caregiver resume",
        "resume after family caregiving",
        "career break resume",
      ],
      priority: "B",
      parentPillarId: "return-to-work-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d56815fb2ebc98062860c02",
      heroAnswer:
        "A resume after caregiving should keep dates honest, mention real training or work briefly and connect earlier experience to the target role. You can explain a family-care gap without sharing intimate details or inventing a job.",
      tags: ["caregiving resume", "career break", "return to work"],
      keyTakeaways: [
        "Caregiving is context, not invented employment.",
        "Use a concise explanation when the timeline needs it.",
        "Show current readiness through real evidence.",
      ],
      faq: [
        {
          question: "Do I need to explain caregiving on my resume?",
          answer:
            "Only when context helps the reader understand a long gap. A short phrase is enough, and private details can stay private.",
        },
        {
          question: "Can caregiving count as work experience?",
          answer:
            "Do not present family caregiving as a job. List separate freelance, volunteer, course or project activity only when it really happened.",
        },
        {
          question: "How do I address the gap in an interview?",
          answer:
            "Use one factual sentence about the caregiving period, then explain your current availability and a relevant skill you have refreshed.",
        },
      ],
      sources: [
        {
          title: "Explain a gap in employment",
          publisher: "National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/explain-gaps-in-work-history",
          accessedAt: "2026-08-11",
        },
        {
          title: "Re-entering the Workforce Resume",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/re-entering-the-workforce-resume",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
