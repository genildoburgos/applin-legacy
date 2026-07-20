import type { MetadataRoute } from "next";

const siteUrl = "https://applin.com.br";

const routes = [
  { path: "/", priority: 1 },
  { path: "/curriculo-com-ia", priority: 0.95 },
  { path: "/curriculo-ats-gupy", priority: 0.85 },
  { path: "/curriculo-programador-junior", priority: 0.85 },
  { path: "/curriculo-para-estagio", priority: 0.85 },
  { path: "/curriculo-primeiro-emprego", priority: 0.8 },
  { path: "/curriculo-transicao-de-carreira", priority: 0.8 },
  { path: "/curriculo-em-ingles", priority: 0.8 },
  { path: "/lp/template-gratis", priority: 0.65 },
  { path: "/ajuda", priority: 0.45 },
  { path: "/privacidade", priority: 0.25 },
  { path: "/termos", priority: 0.25 },
  { path: "/reembolso", priority: 0.35 },
] satisfies Array<{ path: string; priority: number }>;

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" || path.startsWith("/curriculo") ? "weekly" : "monthly",
    priority,
  }));
}
