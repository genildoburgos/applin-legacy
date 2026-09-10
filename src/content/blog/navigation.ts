export interface BlogNavigationItem {
  label: string;
  href: string;
}

export interface BlogNavigationSection {
  label: string;
  href: string;
  topics: BlogNavigationItem[];
}

// Curated editorial taxonomy. Long-tail tags remain available on article pages,
// while this stable set controls the global navigation.
export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = [
  { label: "Currículo", href: "/blog#curriculo", topics: [
    { label: "Currículo ATS", href: "/blog/topicos/curriculo-ats" },
    { label: "Formatação e legibilidade", href: "/blog/topicos/curriculo-pdf-ats" },
    { label: "Palavras-chave", href: "/blog/topicos/palavras-chave-para-curriculo" },
    { label: "Currículo com IA", href: "/blog/topicos/ia-curriculo" },
    { label: "Modelos e formatos", href: "/blog/topicos/modelo-de-curriculo" },
    { label: "Enviar currículo", href: "/blog/topicos/como-enviar-curriculo-pelo-whatsapp" },
  ] },
  { label: "Carreira", href: "/blog#carreira", topics: [
    { label: "Primeiro emprego", href: "/blog/topicos/primeiro-emprego" },
    { label: "Estágio", href: "/blog/topicos/curriculo-estagio" },
    { label: "Transição de carreira", href: "/blog/topicos/transicao-de-carreira" },
    { label: "Carreira em tecnologia", href: "/blog/topicos/curriculo-dev" },
  ] },
  { label: "Emprego", href: "/blog#emprego", topics: [
    { label: "Gupy e plataformas", href: "/blog/topicos/gupy" },
    { label: "Recrutamento e ATS", href: "/blog/topicos/recrutamento" },
    { label: "Entrevista", href: "/blog/topicos/entrevista" },
    { label: "Novo emprego", href: "/blog/topicos/novo-emprego" },
  ] },
  { label: "Profissões", href: "/blog#profissoes", topics: [
    { label: "Administrativo", href: "/blog/topicos/administracao" },
    { label: "Comércio e atendimento", href: "/blog/topicos/atendimento" },
    { label: "Transporte", href: "/blog/topicos/transporte" },
    { label: "Manutenção e indústria", href: "/blog/topicos/manutencao-eletrica" },
    { label: "Serviços gerais", href: "/blog/topicos/curriculo-para-servicos-gerais" },
    { label: "Segurança e portaria", href: "/blog/topicos/controlador-de-acesso" },
  ] },
  { label: "Mercado de trabalho", href: "/blog#mercado-de-trabalho", topics: [
    { label: "Profissionais 50+", href: "/blog/topicos/curriculo-profissional" },
    { label: "Experiência informal", href: "/blog/topicos/trabalho-informal" },
    { label: "Trabalho autônomo", href: "/blog/topicos/trabalho-autonomo" },
    { label: "Retorno ao mercado", href: "/blog/topicos/retorno-ao-mercado" },
  ] },
] as const;
