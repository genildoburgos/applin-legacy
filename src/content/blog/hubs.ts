import type { BlogCluster } from "./config";

export type BlogHubId = "curriculo" | "carreira" | "emprego" | "profissoes" | "mercado-de-trabalho";

export interface BlogHub {
  id: BlogHubId;
  path: `/blog/${BlogHubId}`;
  label: string;
  title: string;
  description: string;
  intro: string;
  shortcutArticleIds: readonly string[];
}

export const BLOG_HUBS: readonly BlogHub[] = [
  {
    id: "curriculo",
    path: "/blog/curriculo",
    label: "Currículo",
    title: "Currículo: guias práticos para conquistar sua próxima vaga",
    description: "Guias do Blog Applin para criar, revisar e adaptar um currículo claro, relevante e compatível com sistemas ATS.",
    intro: "Aprenda a estruturar seu currículo, destacar experiências e adaptar cada candidatura com mais clareza.",
    shortcutArticleIds: ["pdf-vs-word-resume", "ats-resume-basics", "ai-resume-writing"],
  },
  {
    id: "carreira",
    path: "/blog/carreira",
    label: "Carreira",
    title: "Carreira: decisões e próximos passos profissionais",
    description: "Conteúdos do Blog Applin para planejar mudanças, buscar o primeiro emprego e desenvolver sua trajetória profissional.",
    intro: "Encontre orientações para transformar objetivos profissionais em próximos passos possíveis.",
    shortcutArticleIds: ["first-job-resume", "career-change-resume", "junior-developer-resume"],
  },
  {
    id: "emprego",
    path: "/blog/emprego",
    label: "Emprego",
    title: "Emprego: preparação para processos seletivos",
    description: "Guias do Blog Applin sobre candidaturas, plataformas de recrutamento, entrevistas e preparação para encontrar emprego.",
    intro: "Prepare sua candidatura e entenda melhor as etapas que levam da vaga à entrevista.",
    shortcutArticleIds: ["gupy-resume-screening", "send-resume-by-whatsapp"],
  },
  {
    id: "profissoes",
    path: "/blog/profissoes",
    label: "Profissões",
    title: "Profissões: currículos e caminhos para diferentes áreas",
    description: "Artigos do Blog Applin para apresentar experiências e preparar currículos para diferentes profissões e ofícios.",
    intro: "Veja como valorizar competências e experiências de diferentes profissões em uma candidatura mais forte.",
    shortcutArticleIds: ["cashier-resume", "driver-resume", "electrician-resume"],
  },
  {
    id: "mercado-de-trabalho",
    path: "/blog/mercado-de-trabalho",
    label: "Mercado de trabalho",
    title: "Mercado de trabalho: mudanças, oportunidades e experiência",
    description: "Conteúdos do Blog Applin sobre empregabilidade, retorno ao mercado, trabalho autônomo e novas oportunidades.",
    intro: "Entenda como apresentar sua trajetória e navegar diferentes momentos do mercado de trabalho.",
    shortcutArticleIds: ["return-to-work-resume", "self-employed-resume", "older-worker-resume"],
  },
] as const;

export const BLOG_HUB_BY_ID = Object.fromEntries(BLOG_HUBS.map((hub) => [hub.id, hub])) as Record<BlogHubId, BlogHub>;

export const CLUSTER_TO_HUB: Record<BlogCluster, BlogHubId> = {
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  "plataformas-recrutamento": "emprego",
  carreira: "carreira",
  "profissoes-oficios": "profissoes",
  "profissionais-50-plus": "mercado-de-trabalho",
  "experiencia-informal-autonomo": "mercado-de-trabalho",
  "retorno-mercado": "mercado-de-trabalho",
};

export function getBlogHubById(id: string): BlogHub | undefined {
  return BLOG_HUB_BY_ID[id as BlogHubId];
}

export function getBlogHubForCluster(cluster: BlogCluster): BlogHub {
  return BLOG_HUB_BY_ID[CLUSTER_TO_HUB[cluster]];
}
