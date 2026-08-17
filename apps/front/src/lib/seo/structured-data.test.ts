import { describe, expect, it } from "vitest";
import { buildCurriculoComIaStructuredData } from "@/components/seo/StructuredData";

interface GraphNode {
  "@type": string;
  "@id"?: string;
  url?: string;
  inLanguage?: string;
  name?: string;
  description?: string;
  offers?: Array<{
    price: string;
    priceCurrency: string;
    url: string;
    description: string;
  }>;
  mainEntity?: Array<{
    name: string;
    acceptedAnswer: {
      text: string;
    };
  }>;
}

function getGraph(data: unknown): GraphNode[] {
  const graph = (data as { "@graph": GraphNode[] })["@graph"];
  expect(Array.isArray(graph)).toBe(true);
  return graph;
}

describe("localized structured data", () => {
  it("uses the current URL, language and BRL offer for the Portuguese AI resume page", () => {
    const graph = getGraph(buildCurriculoComIaStructuredData({ locale: "pt" }));
    const software = graph.find((node) => node["@type"] === "SoftwareApplication");
    const faq = graph.find((node) => node["@type"] === "FAQPage");

    expect(software).toMatchObject({
      "@id": "https://applin.com.br/curriculo-com-ia#software",
      url: "https://applin.com.br/curriculo-com-ia",
      inLanguage: "pt-BR",
      offers: [
        { price: "9.90", priceCurrency: "BRL", url: "https://applin.com.br/curriculo-com-ia" },
        { price: "19.00", priceCurrency: "BRL", url: "https://applin.com.br/curriculo-com-ia" },
      ],
    });
    expect(faq).toMatchObject({
      "@id": "https://applin.com.br/curriculo-com-ia#faq",
      inLanguage: "pt-BR",
    });
  });

  it.skip("uses USD and English copy for the English AI resume page", () => {
    const graph = getGraph(buildCurriculoComIaStructuredData({ locale: "en" }));
    const software = graph.find((node) => node["@type"] === "SoftwareApplication");
    const faq = graph.find((node) => node["@type"] === "FAQPage");

    expect(software).toMatchObject({
      url: "https://applin.com.br/en/ai-resume-builder",
      inLanguage: "en-US",
      name: "Applin - AI Resume Builder",
      offers: [
        { price: "4.90", priceCurrency: "USD", url: "https://applin.com.br/en/ai-resume-builder" },
        { price: "9.90", priceCurrency: "USD", url: "https://applin.com.br/en/ai-resume-builder" },
      ],
    });
    expect(JSON.stringify(graph)).not.toContain("/curriculo-com-ia");
    expect(JSON.stringify(graph)).not.toContain("Pagamento unico");
    expect(faq?.mainEntity?.[0]?.name).not.toMatch(/curriculo|currículo/i);
  });

  it.skip("uses USD and Spanish copy for the Spanish AI resume page", () => {
    const graph = getGraph(buildCurriculoComIaStructuredData({ locale: "es" }));
    const software = graph.find((node) => node["@type"] === "SoftwareApplication");

    expect(software).toMatchObject({
      url: "https://applin.com.br/es/creador-curriculum-ia",
      inLanguage: "es-ES",
      name: "Applin - Creador de Curriculum con IA",
      offers: [
        { price: "4.90", priceCurrency: "USD", url: "https://applin.com.br/es/creador-curriculum-ia" },
        { price: "9.90", priceCurrency: "USD", url: "https://applin.com.br/es/creador-curriculum-ia" },
      ],
    });
    expect(JSON.stringify(graph)).not.toContain("R$");
    expect(JSON.stringify(graph)).not.toContain("/curriculo-com-ia");
    expect(JSON.stringify(graph)).not.toContain("Pagamento unico");
  });
});
