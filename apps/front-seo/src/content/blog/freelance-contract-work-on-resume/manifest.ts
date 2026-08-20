import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "freelance-contract-work-resume",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "freelance-contract-work-on-resume",
      title: "How to List Freelance and Contract Work on a Resume",
      description:
        "Show freelance and contract work on a resume with clear scope, dates, client context and truthful outcomes.",
      excerpt:
        "A practical way to group projects, label contract relationships and make independent work readable to employers.",
      category: "Experience and self-employment",
      cluster: "experiencia-informal-autonomo",
      primaryQuestion:
        "How should freelance and contract work appear on a resume?",
      relatedArticleIds: ["self-employed-resume", "career-gap-resume"],
      primaryKeyword: "freelance contract work on resume",
      secondaryKeywords: [
        "freelance resume",
        "contract work resume",
        "list freelance projects",
      ],
      priority: "B",
      parentPillarId: "self-employed-resume",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d5681d6b82bddcb0dd4aea8",
      heroAnswer:
        "List freelance and contract work as experience with a clear role, date range, client context and deliverables you can defend. Group similar projects when that improves clarity, label relationships accurately and never stretch dates or invent client results.",
      tags: ["freelance resume", "contract work", "project experience"],
      keyTakeaways: [
        "Choose a truthful grouping for short projects.",
        "Describe deliverables and context, not just client names.",
        "Keep overlapping contracts and dates accurate.",
      ],
      faq: [
        {
          question: "Should I list every freelance client?",
          answer:
            "No. Group similar work or list selected projects. Name clients only with permission and when the name adds useful context.",
        },
        {
          question: "Can contract work count as experience?",
          answer:
            "Yes. Label it as contract or project work and describe the real responsibilities, dates and deliverables.",
        },
        {
          question: "How do I show freelance results without metrics?",
          answer:
            "Describe a completed deliverable, process, milestone or observable change when a reliable number is unavailable.",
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
          title: "How to List Freelance Work on a Resume",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/freelance-work-on-resume",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
