import type { BlogCluster } from "./config";

export type BlogTopicIndexPolicy = "noindex" | "index";

export interface BlogTopic {
  id: string;
  slug: string;
  label: string;
  section: string;
  cluster: BlogCluster;
  description: string;
  indexPolicy: BlogTopicIndexPolicy;
  minimumArticles: number;
}

const topicDefinitions: readonly [string, string, string, string, BlogCluster][] = [
  ["curriculo-ats", "curriculo-ats", "Currículo ATS", "curriculo", "ats-fundamentos"],
  ["curriculo-pdf-ats", "curriculo-pdf-ats", "Formatação e legibilidade", "curriculo", "formatacao-legibilidade"],
  ["palavras-chave-para-curriculo", "palavras-chave-para-curriculo", "Palavras-chave", "curriculo", "palavras-chave"],
  ["ia-curriculo", "ia-curriculo", "Currículo com IA", "curriculo", "palavras-chave"],
  ["modelo-de-curriculo", "modelo-de-curriculo", "Modelos e formatos", "curriculo", "formatacao-legibilidade"],
  ["como-enviar-curriculo-pelo-whatsapp", "como-enviar-curriculo-pelo-whatsapp", "Enviar currículo", "curriculo", "formatacao-legibilidade"],
  ["primeiro-emprego", "primeiro-emprego", "Primeiro emprego", "carreira", "carreira"],
  ["curriculo-estagio", "curriculo-estagio", "Estágio", "carreira", "carreira"],
  ["transicao-de-carreira", "transicao-de-carreira", "Transição de carreira", "carreira", "carreira"],
  ["curriculo-dev", "curriculo-dev", "Carreira em tecnologia", "carreira", "carreira"],
  ["gupy", "gupy", "Gupy e plataformas", "emprego", "plataformas-recrutamento"],
  ["recrutamento", "recrutamento", "Recrutamento e ATS", "emprego", "plataformas-recrutamento"],
  ["entrevista", "entrevista", "Entrevista", "emprego", "carreira"],
  ["novo-emprego", "novo-emprego", "Novo emprego", "emprego", "carreira"],
  ["administracao", "administracao", "Administrativo", "profissoes", "profissoes-oficios"],
  ["atendimento", "atendimento", "Comércio e atendimento", "profissoes", "profissoes-oficios"],
  ["transporte", "transporte", "Transporte", "profissoes", "profissoes-oficios"],
  ["manutencao-eletrica", "manutencao-eletrica", "Manutenção e indústria", "profissoes", "profissoes-oficios"],
  ["curriculo-para-servicos-gerais", "curriculo-para-servicos-gerais", "Serviços gerais", "profissoes", "profissoes-oficios"],
  ["controlador-de-acesso", "controlador-de-acesso", "Segurança e portaria", "profissoes", "profissoes-oficios"],
  ["curriculo-profissional", "curriculo-profissional", "Profissionais 50+", "mercado-de-trabalho", "profissionais-50-plus"],
  ["trabalho-informal", "trabalho-informal", "Experiência informal", "mercado-de-trabalho", "experiencia-informal-autonomo"],
  ["trabalho-autonomo", "trabalho-autonomo", "Trabalho autônomo", "mercado-de-trabalho", "experiencia-informal-autonomo"],
  ["retorno-ao-mercado", "retorno-ao-mercado", "Retorno ao mercado", "mercado-de-trabalho", "retorno-mercado"],
  ["curriculo-operador-de-caixa", "curriculo-operador-de-caixa", "Currículo para operador de caixa", "profissoes", "profissoes-oficios"],
  ["atividades-desenvolvidas", "atividades-desenvolvidas-curriculo", "Atividades desenvolvidas", "curriculo", "formatacao-legibilidade"],
  ["curriculo-para-porteiro", "curriculo-para-porteiro", "Currículo para porteiro", "profissoes", "profissoes-oficios"],
  ["curriculo-para-motorista", "curriculo-para-motorista", "Currículo para motorista", "profissoes", "profissoes-oficios"],
  ["curriculo-cuidador-de-idosos", "curriculo-cuidador-de-idosos", "Currículo para cuidador de idosos", "profissoes", "profissoes-oficios"],
  ["curriculo-em-ingles", "curriculo-em-ingles", "Currículo em inglês", "curriculo", "formatacao-legibilidade"],
  ["curriculo-eletricista-industrial", "curriculo-eletricista-industrial", "Currículo de eletricista industrial", "profissoes", "profissoes-oficios"],
  ["programador-junior", "programador-junior", "Programador júnior", "carreira", "carreira"],
  ["curriculo-senior", "curriculo-senior", "Currículo sênior", "mercado-de-trabalho", "profissionais-50-plus"],
  ["curriculo-mecanico-de-manutencao", "curriculo-mecanico-de-manutencao", "Currículo para mecânico de manutenção", "profissoes", "profissoes-oficios"],
  ["curriculo-auxiliar-de-producao", "curriculo-auxiliar-de-producao", "Currículo para auxiliar de produção", "profissoes", "profissoes-oficios"],
  ["curriculo-recepcionista", "curriculo-recepcionista", "Currículo para recepcionista", "profissoes", "profissoes-oficios"],
  ["curriculo-vendedor-de-loja", "curriculo-vendedor-de-loja", "Currículo para vendedor de loja", "profissoes", "profissoes-oficios"],
  ["frases-para-experiencia-profissional", "frases-para-experiencia-profissional", "Frases para experiência profissional", "curriculo", "formatacao-legibilidade"],
] as const;

const TOPIC_LABELS: Record<string, string> = {
  "curriculo-ats": "Curr\u00edculo ATS",
  "curriculo-pdf-ats": "Formata\u00e7\u00e3o e legibilidade",
  "ia-curriculo": "Curr\u00edculo com IA",
  "como-enviar-curriculo-pelo-whatsapp": "Enviar curr\u00edculo",
  "curriculo-estagio": "Est\u00e1gio",
  "transicao-de-carreira": "Transi\u00e7\u00e3o de carreira",
  "atendimento": "Com\u00e9rcio e atendimento",
  "manutencao-eletrica": "Manuten\u00e7\u00e3o e ind\u00fastria",
  "curriculo-para-servicos-gerais": "Servi\u00e7os gerais",
  "controlador-de-acesso": "Seguran\u00e7a e portaria",
  "trabalho-informal": "Experi\u00eancia informal",
  "trabalho-autonomo": "Trabalho aut\u00f4nomo",
  "curriculo-operador-de-caixa": "Curr\u00edculo para operador de caixa",
  "atividades-desenvolvidas": "Atividades desenvolvidas",
  "curriculo-para-porteiro": "Curr\u00edculo para porteiro",
  "curriculo-para-motorista": "Curr\u00edculo para motorista",
  "curriculo-cuidador-de-idosos": "Curr\u00edculo para cuidador de idosos",
  "curriculo-em-ingles": "Curr\u00edculo em ingl\u00eas",
  "curriculo-eletricista-industrial": "Curr\u00edculo de eletricista industrial",
  "programador-junior": "Programador j\u00fanior",
  "curriculo-senior": "Curr\u00edculo s\u00eanior",
  "curriculo-mecanico-de-manutencao": "Curr\u00edculo para mec\u00e2nico de manuten\u00e7\u00e3o",
  "curriculo-auxiliar-de-producao": "Curr\u00edculo para auxiliar de produ\u00e7\u00e3o",
  "curriculo-recepcionista": "Curr\u00edculo para recepcionista",
  "curriculo-vendedor-de-loja": "Curr\u00edculo para vendedor de loja",
  "frases-para-experiencia-profissional": "Frases para experi\u00eancia profissional",
};

export const BLOG_TOPICS: readonly BlogTopic[] = topicDefinitions.map(([id, slug, label, section, cluster]) => ({
  id,
  slug,
  label: TOPIC_LABELS[id] ?? label,
  section,
  cluster,
  description: `Artigos do Blog Applin sobre ${label.toLocaleLowerCase("pt-BR")}.`,
  indexPolicy: "noindex",
  minimumArticles: 3,
}));

const topicsById = new Map(BLOG_TOPICS.map((topic) => [topic.id, topic]));
const topicsBySlug = new Map(BLOG_TOPICS.map((topic) => [topic.slug, topic]));

export function getBlogTopicById(id: string): BlogTopic | undefined { return topicsById.get(id); }
export function getBlogTopicBySlug(slug: string): BlogTopic | undefined { return topicsBySlug.get(slug); }
export function getBlogTopicUrlById(id: string): string {
  const topic = getBlogTopicById(id);
  if (!topic) throw new Error(`Tópico editorial inexistente: ${id}`);
  return `/blog/topicos/${topic.slug}`;
}
