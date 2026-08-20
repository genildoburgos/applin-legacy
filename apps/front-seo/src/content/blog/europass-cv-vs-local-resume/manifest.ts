import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "europass-cv-vs-local-resume",
  translations: {
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "europass-cv-o-curriculum",
      title: "Europass o currículum local: cuál usar",
      description:
        "Compara Europass con un currículum local y elige el formato según la oferta, el país, el sector y las instrucciones de la institución.",
      excerpt:
        "Una guía para saber cuándo Europass ayuda y cuándo conviene un CV más directo y adaptado al mercado.",
      category: "Formato y legibilidad",
      cluster: "formatacao-legibilidade",
      primaryQuestion: "¿Conviene usar Europass o un currículum local?",
      relatedArticleIds: ["english-resume", "simple-professional-resume"],
      primaryKeyword: "Europass o currículum",
      secondaryKeywords: [
        "Europass CV España",
        "currículum local Europa",
        "formato Europass",
      ],
      priority: "B",
      parentPillarId: "simple-professional-resume",
      targetMarket: "ES",
      notionPageId: "3a76ad1f9d5681b2b3c5c5e063cb9606",
      heroAnswer:
        "Europass puede ser útil cuando una institución o convocatoria lo solicita, pero no es automáticamente el mejor formato para cada empleo. Compara las instrucciones con las convenciones locales, conserva información verdadera y adapta el documento al sector y al país.",
      tags: ["Europass", "CV europeo", "currículum local"],
      keyTakeaways: [
        "La oferta o institución decide el formato.",
        "Europass no sustituye la adaptación al puesto.",
        "Las convenciones cambian entre España y América Latina.",
      ],
      faq: [
        {
          question: "¿Europass es obligatorio en Europa?",
          answer:
            "No de forma universal. Algunas instituciones lo solicitan y muchas empresas aceptan o prefieren formatos locales.",
        },
        {
          question: "¿Puedo usar Europass para cualquier oferta?",
          answer:
            "Puedes usarlo si no contradice las instrucciones, pero revisa si un formato breve y local comunica mejor tu experiencia.",
        },
        {
          question: "¿Qué información debo revisar al traducirlo?",
          answer:
            "Comprueba títulos, fechas, idiomas, competencias y datos personales; no aumentes niveles ni inventes equivalencias.",
        },
      ],
      sources: [
        {
          title: "Create your Europass CV",
          publisher: "Europass",
          url: "https://europass.europa.eu/en/create-europass-cv",
          accessedAt: "2026-08-11",
        },
        {
          title: "Work in Europe",
          publisher: "Your Europe",
          url: "https://europa.eu/youreurope/citizens/work/find-job/index_en.htm",
          accessedAt: "2026-08-11",
        },
        {
          title: "Ejemplos de Curriculum Vitae",
          publisher: "LiveCareer España",
          url: "https://www.livecareer.es/curriculum-vitae-ejemplos",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
