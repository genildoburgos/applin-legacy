import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "colombia-resume",
  translations: {
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "como-hacer-hoja-de-vida-colombia",
      title: "Cómo hacer una hoja de vida para Colombia",
      description:
        "Organiza una hoja de vida para Colombia con perfil, experiencia, formación y datos adecuados a la convocatoria.",
      excerpt:
        "Una guía para distinguir candidaturas privadas de formularios oficiales y adaptar la hoja de vida a cada proceso.",
      category: "Formato y legibilidad",
      cluster: "formatacao-legibilidade",
      primaryQuestion: "¿Cómo hacer una hoja de vida para Colombia?",
      relatedArticleIds: ["simple-professional-resume", "english-resume"],
      primaryKeyword: "hoja de vida Colombia",
      secondaryKeywords: [
        "cómo hacer hoja de vida Colombia",
        "hoja de vida laboral",
        "formato hoja de vida Colombia",
      ],
      priority: "B",
      parentPillarId: "simple-professional-resume",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d56813eb284c00d1b3a5f88",
      heroAnswer:
        "Una hoja de vida para Colombia debe presentar con claridad el perfil, la experiencia, la formación y las habilidades relacionadas con la vacante. La convocatoria concreta decide si pide formato propio, soportes o datos adicionales; no conviertas una plantilla general en una regla oficial.",
      tags: [
        "hoja de vida Colombia",
        "currículum Colombia",
        "búsqueda de empleo",
      ],
      keyTakeaways: [
        "Lee la convocatoria antes de elegir el formato.",
        "Usa experiencia y formación comprobables.",
        "Distingue una candidatura privada de un trámite oficial.",
      ],
      faq: [
        {
          question: "¿Hoja de vida y currículum son lo mismo?",
          answer:
            "En Colombia se usa habitualmente ‘hoja de vida’, pero el contenido y los requisitos dependen de la empresa o convocatoria.",
        },
        {
          question: "¿Debo incluir todos mis datos personales?",
          answer:
            "Incluye solo los datos solicitados y necesarios. La foto, referencias o documentos dependen del proceso concreto.",
        },
        {
          question: "¿Puedo usar la misma hoja de vida para todas las ofertas?",
          answer:
            "Conviene adaptar perfil, experiencia y soportes a los requisitos de cada oferta.",
        },
      ],
      sources: [
        {
          title: "Trabajo y empleo",
          publisher: "SENA",
          url: "https://www.sena.edu.co/es-co/trabajo/Paginas/default.aspx",
          accessedAt: "2026-08-11",
        },
        {
          title: "Hoja de vida para empleo público",
          publisher: "Función Pública Colombia",
          url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=155636",
          accessedAt: "2026-08-11",
        },
        {
          title: "Hoja de vida",
          publisher: "Ministerio del Trabajo de Colombia",
          url: "https://www.mintrabajo.gov.co/empleo-y-pensiones/empleo/hoja-de-vida",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
