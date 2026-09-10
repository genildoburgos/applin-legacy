import { getBlogTopicById, getBlogTopicUrlById } from "./topics";

export interface BlogNavigationItem {
  topicId: string;
  label: string;
  href: string;
}

export interface BlogNavigationSection {
  label: string;
  href: string;
  topics: readonly BlogNavigationItem[];
}

function topic(topicId: string, label?: string): BlogNavigationItem {
  const editorialTopic = getBlogTopicById(topicId);
  if (!editorialTopic) throw new Error(`Tópico de navegação inexistente: ${topicId}`);
  return { topicId, label: label ?? editorialTopic.label, href: getBlogTopicUrlById(topicId) };
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = [
  { label: "Currículo", href: "/blog#curriculo", topics: [
    topic("curriculo-ats"), topic("curriculo-pdf-ats"), topic("palavras-chave-para-curriculo"), topic("ia-curriculo"), topic("modelo-de-curriculo"), topic("como-enviar-curriculo-pelo-whatsapp"),
  ] },
  { label: "Carreira", href: "/blog#carreira", topics: [
    topic("primeiro-emprego"), topic("curriculo-estagio"), topic("transicao-de-carreira"), topic("curriculo-dev"),
  ] },
  { label: "Emprego", href: "/blog#emprego", topics: [
    topic("gupy"), topic("recrutamento"), topic("entrevista"), topic("novo-emprego"),
  ] },
  { label: "Profissões", href: "/blog#profissoes", topics: [
    topic("administracao"), topic("atendimento"), topic("transporte"), topic("manutencao-eletrica"), topic("curriculo-para-servicos-gerais"), topic("controlador-de-acesso"),
  ] },
  { label: "Mercado de trabalho", href: "/blog#mercado-de-trabalho", topics: [
    topic("curriculo-profissional"), topic("trabalho-informal"), topic("trabalho-autonomo"), topic("retorno-ao-mercado"),
  ] },
] as const;
