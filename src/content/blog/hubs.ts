import type { BlogCluster } from "./config";

export interface BlogHubCluster {
  id: BlogCluster;
  title: string;
  description: string;
  questions: readonly { question: string; answer: string }[];
}

export type BlogHubId = "curriculo" | "carreira" | "emprego" | "profissoes" | "mercado-de-trabalho";

export interface BlogHub {
  id: BlogHubId;
  path: `/blog/${BlogHubId}`;
  label: string;
  title: string;
  description: string;
  intro: string;
  shortcutArticleIds: readonly string[];
  clusters: readonly BlogHubCluster[];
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
    clusters: [
      { id: "ats-fundamentos", title: "Currículo ATS", description: "Entenda como preparar um currículo claro para sistemas de recrutamento.", questions: [{ question: "O que é um currículo ATS?", answer: "É um currículo organizado com texto legível e informações relevantes para facilitar a leitura por sistemas de triagem e recrutadores." }] },
      { id: "formatacao-legibilidade", title: "Formatação e legibilidade", description: "Escolha formatos, estruturas e elementos que tornam seu currículo mais fácil de ler.", questions: [{ question: "Qual formato de currículo é mais indicado?", answer: "O formato ideal depende da vaga, mas deve priorizar leitura simples, seções claras e compatibilidade com o canal de candidatura." }] },
      { id: "palavras-chave", title: "Palavras-chave", description: "Aprenda a destacar competências e termos importantes para cada oportunidade.", questions: [{ question: "Como escolher palavras-chave para o currículo?", answer: "Use os termos que descrevem requisitos, ferramentas e competências presentes na vaga, sempre mantendo fidelidade à sua experiência." }] },
    ],
  },
  {
    id: "carreira",
    path: "/blog/carreira",
    label: "Carreira",
    title: "Carreira: decisões e próximos passos profissionais",
    description: "Conteúdos do Blog Applin para planejar mudanças, buscar o primeiro emprego e desenvolver sua trajetória profissional.",
    intro: "Encontre orientações para transformar objetivos profissionais em próximos passos possíveis.",
    shortcutArticleIds: ["first-job-resume", "career-change-resume", "junior-developer-resume"],
    clusters: [{ id: "carreira", title: "Planejamento de carreira", description: "Reflita sobre mudanças, objetivos e decisões para sua trajetória profissional.", questions: [{ question: "Como começar a planejar minha carreira?", answer: "Comece identificando seus objetivos, habilidades atuais e o próximo passo mais viável para se aproximar da carreira desejada." }] }],
  },
  {
    id: "emprego",
    path: "/blog/emprego",
    label: "Emprego",
    title: "Emprego: preparação para processos seletivos",
    description: "Guias do Blog Applin sobre candidaturas, plataformas de recrutamento, entrevistas e preparação para encontrar emprego.",
    intro: "Prepare sua candidatura e entenda melhor as etapas que levam da vaga à entrevista.",
    shortcutArticleIds: ["gupy-resume-screening", "send-resume-by-whatsapp"],
    clusters: [{ id: "plataformas-recrutamento", title: "Plataformas de recrutamento", description: "Melhore sua candidatura em sites, sistemas e processos seletivos digitais.", questions: [{ question: "Como aumentar as chances de o currículo ser encontrado?", answer: "Mantenha o currículo atualizado, use termos relacionados à vaga e preencha as informações solicitadas pela plataforma com consistência." }] }],
  },
  {
    id: "profissoes",
    path: "/blog/profissoes",
    label: "Profissões",
    title: "Profissões: currículos e caminhos para diferentes áreas",
    description: "Artigos do Blog Applin para apresentar experiências e preparar currículos para diferentes profissões e ofícios.",
    intro: "Veja como valorizar competências e experiências de diferentes profissões em uma candidatura mais forte.",
    shortcutArticleIds: ["cashier-resume", "driver-resume", "electrician-resume"],
    clusters: [{ id: "profissoes-oficios", title: "Profissões e ofícios", description: "Encontre orientações para apresentar experiências práticas em diferentes áreas.", questions: [{ question: "Como adaptar o currículo para uma profissão específica?", answer: "Destaque atividades realizadas, ferramentas dominadas e resultados que tenham relação direta com a profissão e a vaga desejada." }] }],
  },
  {
    id: "mercado-de-trabalho",
    path: "/blog/mercado-de-trabalho",
    label: "Mercado de trabalho",
    title: "Mercado de trabalho: mudanças, oportunidades e experiência",
    description: "Conteúdos do Blog Applin sobre empregabilidade, retorno ao mercado, trabalho autônomo e novas oportunidades.",
    intro: "Entenda como apresentar sua trajetória e navegar diferentes momentos do mercado de trabalho.",
    shortcutArticleIds: ["return-to-work-resume", "self-employed-resume", "older-worker-resume"],
    clusters: [
      { id: "profissionais-50-plus", title: "Profissionais 50+", description: "Valorize experiência e atualize sua apresentação profissional.", questions: [{ question: "Como destacar experiência sem deixar o currículo muito longo?", answer: "Priorize experiências recentes e relevantes, resumindo atividades antigas que ainda contribuam para a vaga pretendida." }] },
      { id: "experiencia-informal-autonomo", title: "Experiência autônoma e informal", description: "Transforme trabalhos autônomos e informais em experiências profissionais claras.", questions: [{ question: "Experiência informal pode entrar no currículo?", answer: "Sim. Descreva a atividade, o período, as responsabilidades e as competências desenvolvidas de forma objetiva." }] },
      { id: "retorno-mercado", title: "Retorno ao mercado", description: "Organize sua trajetória para voltar a buscar oportunidades com mais confiança.", questions: [{ question: "Como explicar um período fora do mercado?", answer: "Apresente o período com transparência e destaque cursos, projetos, cuidados pessoais ou outras atividades relevantes realizadas nesse intervalo." }] },
    ],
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
