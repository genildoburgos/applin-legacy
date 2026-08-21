import type { Metadata } from "next";
import EditorPicksSection from "@/components/editorial/EditorPicksSection";
import HeroFeatureSection from "@/components/editorial/HeroFeatureSection";
import RecentPublicationsSection from "@/components/editorial/RecentPublicationsSection";
import SecondaryArticlesGrid from "@/components/editorial/SecondaryArticlesGrid";
import ThemeSection from "@/components/editorial/ThemeSection";
import StructuredData, { buildEditorialHomeStructuredData } from "@/components/seo/StructuredData";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { buildHomeEditorialData } from "@/lib/editorial/homeData";

const title = "Applin — Portal de Carreira e Empregabilidade";
const description = "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade. Artigos, guias e dicas para profissionais em todas as fases da vida profissional.";
export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"), title, description,
  openGraph: { title, description, url: "https://applin.com.br/", type: "website", siteName: "Applin", locale: "pt_BR", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }] },
  alternates: { canonical: "https://applin.com.br/" }, robots: { index: true, follow: true },
};
const sectionTitles: Record<string, string> = { curriculo: "Currículo", carreira: "Carreira", emprego: "Emprego", profissoes: "Profissões", "mercado-de-trabalho": "Mercado de trabalho" };
const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

export default function EditorialHomePage() {
  const data = buildHomeEditorialData(blogPostsFromRegistry);
  return <><StructuredData data={buildEditorialHomeStructuredData(data.recent)} /><div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"><HeroFeatureSection featured={data.featured} /><SecondaryArticlesGrid secondary={data.secondary} /></div>
    <RecentPublicationsSection recent={data.recent} />
    {sectionOrder.map((section) => <ThemeSection key={section} title={sectionTitles[section]} anchorId={section} articles={data.byTheme[section] ?? []} />)}
    <EditorPicksSection editorPicks={data.editorPicks} />
  </div></>;
}
