import type { Metadata } from "next";
import StructuredData from "@/components/seo/StructuredData";

const pageUrl = "https://applin.com.br/blog/politica-editorial";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Política editorial | Blog Applin",
  description: "Como o Blog Applin pesquisa, produz, revisa e atualiza seus conteúdos sobre currículo, carreira e empregabilidade.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Política editorial | Blog Applin",
    description: "Conheça os critérios de pesquisa, revisão e atualização do Blog Applin.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Política editorial | Blog Applin" }],
  },
  twitter: { card: "summary_large_image", title: "Política editorial | Blog Applin", description: "Conheça os critérios de pesquisa, revisão e atualização do Blog Applin.", images: ["https://applin.com.br/opengraph-image"] },
  robots: { index: true, follow: true },
};

const sections = [
  {
    title: "Como escolhemos os temas",
    text: "Priorizamos dúvidas reais de candidatos, mudanças relevantes nos processos seletivos e temas que ajudam a construir currículos mais claros, objetivos e adequados a vagas reais.",
  },
  {
    title: "Como produzimos os conteúdos",
    text: "Cada artigo é estruturado a partir da intenção de busca, da pergunta principal do leitor e de exemplos aplicáveis. Quando usamos informações externas, registramos as fontes no próprio artigo para que o leitor possa consultá-las.",
  },
  {
    title: "Revisão e atualização",
    text: "Revisamos conteúdos quando informações, práticas de recrutamento ou recomendações importantes mudam. As datas de atualização e, quando aplicável, de revisão ficam visíveis no artigo.",
  },
  {
    title: "Independência e transparência",
    text: "As recomendações editoriais são produzidas para informar. Quando um artigo apresenta um serviço da Applin, identificamos essa relação por meio de uma chamada clara e contextualizada.",
  },
  {
    title: "Limites do conteúdo",
    text: "Os artigos são informativos e não substituem orientação jurídica, contábil, médica ou profissional individualizada. O leitor deve avaliar sua situação antes de tomar decisões.",
  },
] as const;

export default function EditorialPolicyPage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Política editorial | Blog Applin",
          description: "Critérios de pesquisa, revisão e atualização do Blog Applin.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Sobre o blog</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Política editorial</h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          O Blog Applin produz guias práticos para ajudar candidatos a comunicar sua experiência com clareza e tomar decisões mais informadas sobre carreira.
        </p>

        <div className="mt-12 space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-lg font-semibold text-foreground">{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          <p>
            <strong className="font-semibold text-foreground">Última atualização desta política:</strong> 10 de setembro de 2026.
          </p>
        </div>
      </main>
    </>
  );
}
