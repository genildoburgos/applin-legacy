import { defineBlogArticle } from "../types";
import { createEnDraftTranslation, EN_DRAFT_SOURCES } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "resume-after-retirement",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "resume-after-retirement",
      title: "Resume After Retirement: Return to Work With a Clear Story",
      description:
        "Build a clear resume after retirement for part-time, contract or full-time work without hiding dates or overexplaining personal details.",
      excerpt:
        "A practical guide to framing recent activity, availability and transferable experience after retirement.",
      category: "Returning to work",
      cluster: "retorno-mercado",
      primaryQuestion: "How do you write a resume after retirement?",
      relatedArticleIds: [
        "older-worker-resume",
        "return-to-work-resume",
        "career-gap-resume",
      ],
      primaryKeyword: "resume after retirement",
      secondaryKeywords: [
        "retiree resume",
        "return to work after retirement",
        "part time resume for retirees",
        "resume for retired person",
      ],
      priority: "B",
      parentPillarId: "older-worker-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d5681ffbd2beaa34ea3097f",
      heroAnswer:
        "A resume after retirement should lead with the role, availability and recent relevant activity you can offer now. Keep retirement context brief, preserve accurate dates and use older experience selectively when it proves a requirement.",
      tags: ["resume after retirement", "retiree resume", "returning to work"],
      keyTakeaways: [
        "Lead with the work you want now.",
        "Describe real consulting, volunteering or training without inventing employment.",
        "Keep personal retirement details brief and optional.",
      ],
      faq: [
        {
          question: "Should I list retirement as a job?",
          answer:
            "No. Mention a retirement period briefly when it helps explain dates, and list only real work, learning, volunteering or projects as activities.",
        },
        {
          question: "Can a retiree apply for full-time work?",
          answer:
            "Yes, when the role and availability match. State the schedule you are seeking instead of asking the employer to infer it.",
        },
        {
          question: "How much older experience should I include?",
          answer:
            "Keep older work when it supports the target role, but give more space to recent and directly relevant evidence.",
        },
      ],
      sources: [
        EN_DRAFT_SOURCES.harvard,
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
