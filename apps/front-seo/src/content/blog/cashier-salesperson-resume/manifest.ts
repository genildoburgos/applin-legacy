import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";
export const articleManifest = defineBlogArticle({
  articleId: "cashier-salesperson-resume",
  translations: {
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-cajero-vendedor",
      title: "Currículum de cajero o vendedor: caja, atención y ventas",
      description:
        "Crea un currículum de cajero o vendedor con experiencia en cobros, atención, reposición, inventario y ventas sin inventar resultados.",
      excerpt:
        "Una guía práctica para adaptar la experiencia de tienda a una oferta de caja, ventas o atención al cliente.",
      category: "Oficios y comercio",
      cluster: "profissoes-oficios",
      primaryQuestion: "¿Cómo hacer un currículum de cajero o vendedor?",
      relatedArticleIds: [
        "cashier-resume",
        "retail-salesperson-resume",
        "simple-professional-resume",
      ],
      primaryKeyword: "currículum cajero",
      secondaryKeywords: [
        "currículum vendedor",
        "habilidades cajero CV",
        "experiencia en tienda currículum",
        "atención al cliente CV",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d56811eb8aafbfa47ef0ac8",
      heroAnswer:
        "Un currículum de cajero o vendedor debe mostrar cobros, atención, reposición, inventario y apoyo a ventas según la oferta. Elige el título que corresponda a tu experiencia, describe el sistema de caja o tienda que utilizaste y demuestra servicio sin inventar metas.",
      tags: ["currículum cajero", "currículum vendedor", "atención al cliente"],
      keyTakeaways: [
        "Distingue caja, ventas y funciones combinadas.",
        "Describe TPV, cobros, reposición y atención con hechos.",
        "Usa resultados solo cuando sean comprobables.",
      ],
      faq: [
        {
          question: "¿Debo presentarme como cajero o vendedor?",
          answer:
            "Usa el título más cercano a la oferta y describe también las funciones complementarias que realmente realizaste.",
        },
        {
          question: "¿Cómo muestro resultados sin cifras?",
          answer:
            "Explica procesos, calidad de atención, seguimiento o resolución de dudas sin inventar porcentajes o metas.",
        },
        {
          question: "¿Qué habilidades debe tener un cajero?",
          answer:
            "Incluye cobros, precisión, atención, manejo de caja o TPV e inventario solo en el nivel que puedas demostrar.",
        },
      ],
      sources: [
        {
          title: "Ejemplos de currículum",
          publisher: "LiveCareer España",
          url: "https://www.livecareer.es/curriculum-vitae-ejemplos",
          accessedAt: "2026-08-11",
        },
        {
          title: "Crear un currículum profesional",
          publisher: "CVwizard",
          url: "https://www.cvwizard.com/es",
          accessedAt: "2026-08-11",
        },
        {
          title: "Mi CV Ideal",
          publisher: "Mi CV Ideal España",
          url: "https://www.micvideal.es/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
