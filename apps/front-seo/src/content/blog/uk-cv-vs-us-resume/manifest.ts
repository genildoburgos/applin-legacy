import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "uk-cv-vs-us-resume",
  translations: {
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "uk-cv-vs-us-resume",
      title: "UK CV vs US Resume: What to Localize",
      description:
        "Compare UK CV and US resume conventions for terminology, spelling, personal details, length and sections without treating either market as universal.",
      excerpt:
        "A practical market-localization guide for applicants moving between UK and US applications.",
      category: "Formatting and readability",
      cluster: "formatacao-legibilidade",
      primaryQuestion:
        "What is the difference between a UK CV and a US resume?",
      relatedArticleIds: ["english-resume", "simple-professional-resume"],
      primaryKeyword: "UK CV vs US resume",
      secondaryKeywords: [
        "British CV format",
        "UK resume differences",
        "CV personal details UK",
        "US resume vs CV",
      ],
      priority: "B",
      parentPillarId: "english-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d5681898b64c4fd43c3c381",
      heroAnswer:
        "A UK CV and a US resume use similar evidence but different conventions. Localize terminology, spelling, personal details and length to the target market, then follow the specific vacancy and sector rather than applying one universal template.",
      tags: ["UK CV", "US resume", "international applications"],
      keyTakeaways: [
        "Use the market's usual term and spelling.",
        "Do not add personal details by default.",
        "Sector and employer instructions can override general conventions.",
      ],
      faq: [
        {
          question: "Is a UK CV the same as a US resume?",
          answer:
            "They overlap, but ‘CV’ is common in the UK while ‘resume’ is common in the US for concise professional applications. Academic and sector-specific documents differ.",
        },
        {
          question: "Should I include a photo?",
          answer:
            "Do not add one by default. Follow the role, local convention and employer instruction when a photo is explicitly requested.",
        },
        {
          question: "Can I use one file for both markets?",
          answer:
            "You can reuse accurate facts, but prepare market-specific wording, spelling and formatting when the applications have different expectations.",
        },
      ],
      sources: [
        {
          title: "CV sections",
          publisher: "UK National Careers Service",
          url: "https://nationalcareers.service.gov.uk/careers-advice/cv-sections",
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
