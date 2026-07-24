import type { Metadata } from "next";

export type BlogPostStatus = "draft" | "published";
export type BlogSearchIntent = "informational" | "commercial-investigation";
export type BlogLocale = "pt-BR" | "en-US" | "es-ES";
export const BLOG_ARTICLE_IDS = [
  "ats-resume-basics",
  "simple-professional-resume",
  "gupy-resume-screening",
  "ai-resume-writing",
  "junior-developer-resume",
  "internship-resume",
  "career-change-resume",
  "english-resume",
  "first-job-resume",
] as const;
export type BlogArticleId = (typeof BLOG_ARTICLE_IDS)[number];
export type BlogCluster =
  | "ats-fundamentos"
  | "formatacao-legibilidade"
  | "palavras-chave"
  | "plataformas-recrutamento"
  | "carreira";
export type BlogCommercialTarget =
  | "/canvas"
  | "/curriculo-com-ia"
  | "/curriculo-ats-gupy"
  | "/curriculo-programador-junior"
  | "/curriculo-para-estagio"
  | "/curriculo-primeiro-emprego"
  | "/curriculo-transicao-de-carreira"
  | "/curriculo-em-ingles"
  | "/lp/template-gratis";

export type BlogCommercialDestination = BlogCommercialTarget;

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogSource {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
}

export interface BlogPost {
  articleId: BlogArticleId;
  slug: string;
  status: BlogPostStatus;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  locale: BlogLocale;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly BlogArticleId[];
  publishedAt: string;
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogSource[];
  faq?: readonly BlogFaqItem[];
}

export interface BlogRegistryValidationResult {
  valid: boolean;
  errors: readonly string[];
}

export const BLOG_BASE_PATH = "/blog";
export const BLOG_CANONICAL_URL = "https://applin.com.br/blog";
export const SITE_URL = "https://applin.com.br";
export const DEFAULT_BLOG_LOCALE = "pt-BR" as const satisfies BlogLocale;

export type BlogHreflang = "pt-BR" | "en" | "es";

export const BLOG_LOCALE_CONFIG = {
  "pt-BR": {
    routePrefix: "",
    hubPath: "/blog",
    hreflang: "pt-BR",
    openGraphLocale: "pt_BR",
    uiLocale: "pt",
    isDefault: true,
  },
  "en-US": {
    routePrefix: "/en",
    hubPath: "/en/blog",
    hreflang: "en",
    openGraphLocale: "en_US",
    uiLocale: "en",
    isDefault: false,
  },
  "es-ES": {
    routePrefix: "/es",
    hubPath: "/es/blog",
    hreflang: "es",
    openGraphLocale: "es_ES",
    uiLocale: "es",
    isDefault: false,
  },
} as const satisfies Record<
  BlogLocale,
  {
    routePrefix: string;
    hubPath: string;
    hreflang: BlogHreflang;
    openGraphLocale: string;
    uiLocale: "pt" | "en" | "es";
    isDefault: boolean;
  }
>;

const kebabCasePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const validCommercialTargets = [
  "/canvas",
  "/curriculo-com-ia",
  "/curriculo-ats-gupy",
  "/curriculo-programador-junior",
  "/curriculo-para-estagio",
  "/curriculo-primeiro-emprego",
  "/curriculo-transicao-de-carreira",
  "/curriculo-em-ingles",
  "/lp/template-gratis",
] as const satisfies readonly BlogCommercialTarget[];

const localizedCommercialDestinations = {
  "pt-BR": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/curriculo-com-ia",
    "/curriculo-ats-gupy": "/curriculo-ats-gupy",
    "/curriculo-programador-junior": "/curriculo-programador-junior",
    "/curriculo-para-estagio": "/curriculo-para-estagio",
    "/curriculo-primeiro-emprego": "/curriculo-primeiro-emprego",
    "/curriculo-transicao-de-carreira": "/curriculo-transicao-de-carreira",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
  "en-US": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/canvas",
    "/curriculo-ats-gupy": "/canvas",
    "/curriculo-programador-junior": "/canvas",
    "/curriculo-para-estagio": "/canvas",
    "/curriculo-primeiro-emprego": "/canvas",
    "/curriculo-transicao-de-carreira": "/canvas",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
  "es-ES": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/canvas",
    "/curriculo-ats-gupy": "/canvas",
    "/curriculo-programador-junior": "/canvas",
    "/curriculo-para-estagio": "/canvas",
    "/curriculo-primeiro-emprego": "/canvas",
    "/curriculo-transicao-de-carreira": "/canvas",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
} as const satisfies Record<BlogLocale, Record<BlogCommercialTarget, BlogCommercialDestination>>;

export const blogPosts = [
  {
    articleId: "ats-resume-basics",
    slug: "curriculo-ats-o-que-e",
    status: "published",
    title: "Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento",
    description:
      "Entenda o que é currículo ATS, como sistemas de recrutamento leem documentos e como estruturar seu currículo com palavras-chave reais, layout limpo e conteúdo verificável.",
    excerpt:
      "Um guia introdutório para candidatos que precisam passar por filtros ATS sem exageros, promessas falsas ou otimização artificial.",
    category: "Currículo ATS",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "O que é currículo ATS e como preparar um currículo para sistemas de recrutamento?",
    locale: "pt-BR",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: ["simple-professional-resume", "gupy-resume-screening", "ai-resume-writing"],
    publishedAt: "2026-07-23",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Currículo ATS é um currículo escrito e formatado para ser lido com clareza por sistemas de recrutamento. A base é usar estrutura simples, termos compatíveis com a vaga e informações profissionais verdadeiras, sem esconder palavras-chave ou inventar experiências.",
    tags: ["currículo ATS", "palavras-chave currículo", "Gupy", "recrutamento"],
    keyTakeaways: [
      "ATS (Applicant Tracking System) é o software usado pelo RH para triagem automática de candidatos.",
      "Prefira layouts de coluna única, texto selecionável e nomes padrão de seções.",
      "Inclua as palavras-chave exatas exigidas na vaga de forma natural dentro do contexto de suas experiências.",
    ],
    faq: [
      {
        question: "Currículo ATS precisa ser sem design?",
        answer:
          "Não necessariamente. O ponto principal é manter hierarquia clara, texto selecionável e seções fáceis de interpretar por sistemas e recrutadores.",
      },
      {
        question: "Posso repetir palavras-chave da vaga no currículo?",
        answer:
          "Sim, desde que elas descrevam competências e experiências reais. Repetição artificial pode prejudicar a leitura humana e a credibilidade do candidato.",
      },
      {
        question: "PDF funciona em ATS?",
        answer:
          "PDF costuma funcionar quando o texto é selecionável e a estrutura é simples. Arquivos escaneados ou com texto em imagem podem dificultar a extração automática.",
      },
    ],
    sources: [
      {
        title: "Como funciona a ordenação da Gupy",
        publisher: "Gupy",
        url: "https://www.gupy.io/blog-do-emprego/como-funciona-a-ordenacao-da-gupy",
        accessedAt: "2026-07-24",
      },
      {
        title: "Veja dicas e boas práticas para o seu currículo na Gupy",
        publisher: "Gupy",
        url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
        accessedAt: "2026-07-24",
      },
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "simple-professional-resume",
    slug: "como-fazer-curriculo-simples-e-profissional",
    status: "published",
    title: "Como fazer um currículo simples e profissional: passo a passo com exemplos",
    description:
      "Aprenda como estruturar um currículo simples, limpo e profissional sem complicações. Veja o que colocar, erros a evitar e como enviar em PDF.",
    excerpt:
      "Um guia prático para candidatos que desejam organizar seu currículo de forma clara, direta e atraente para recrutadores.",
    category: "Formatação & Modelos",
    cluster: "formatacao-legibilidade",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo simples e profissional sem erros?",
    locale: "pt-BR",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia", "/curriculo-primeiro-emprego", "/curriculo-para-estagio"],
    relatedArticleIds: ["ats-resume-basics", "first-job-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "11 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Um currículo simples e profissional deve focar em clareza: cabeçalho com dados de contato diretos, objetivo alinhado ao cargo, resumo profissional de 3 a 4 linhas, experiências em ordem cronológica inversa e formação acadêmica, tudo salvo em PDF de coluna única.",
    tags: ["currículo simples", "como fazer currículo", "primeiro emprego", "modelo de currículo"],
    keyTakeaways: [
      "Prefira layout de coluna única e texto limpo em vez de barras de progresso ou cores chamativas.",
      "Mantenha o foco no objetivo profissional e alinhe os termos do currículo ao cargo desejado.",
      "Sempre salve e envie seu arquivo em formato PDF com nome profissional (ex: Curriculo_SeuNome.pdf).",
    ],
    faq: [
      {
        question: "Qual o tamanho ideal para um currículo simples?",
        answer:
          "O tamanho ideal para profissionais em início ou meio de carreira é de 1 página (máximo 2 páginas para trajetórias muito extensas).",
      },
      {
        question: "Devo colocar foto no currículo?",
        answer:
          "No mercado brasileiro, só coloque foto se a empresa exigir expressamente no anúncio da vaga.",
      },
      {
        question: "Como colocar currículo sem experiência profissional?",
        answer:
          "Destaque projetos acadêmicos, trabalhos voluntários, cursos online e competências desenvolvidas durante seus estudos.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
      {
        title: "Create your Europass CV",
        publisher: "Europass",
        url: "https://europass.europa.eu/en/create-europass-cv",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "ats-resume-basics",
    slug: "what-is-an-ats-resume",
    status: "published",
    title: "What is an ATS resume and how to make yours easier to parse",
    description:
      "Learn what an ATS resume is, how recruiting systems read resumes and how to use clear structure, truthful keywords and readable formatting.",
    excerpt:
      "A practical introduction for candidates who want a resume that works for ATS software and human recruiters without keyword stuffing.",
    category: "ATS Resume",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "What is an ATS resume and how do you prepare one?",
    locale: "en-US",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "9 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "An ATS resume is written and formatted so recruiting software can parse it clearly. Use a simple structure, truthful job keywords and selectable text while keeping the document persuasive for human recruiters.",
    tags: ["ATS resume", "resume keywords", "applicant tracking system", "recruiting"],
    keyTakeaways: [
      "ATS stands for Applicant Tracking System, software used to organize and parse job applications.",
      "One-column layouts, selectable text and standard section names reduce parsing errors.",
      "Use job keywords naturally inside truthful experience descriptions instead of stuffing terms.",
    ],
    faq: [
      {
        question: "Does an ATS resume need to have no design?",
        answer:
          "No. The important point is clear hierarchy, selectable text and sections that both systems and recruiters can understand.",
      },
      {
        question: "Can I repeat job keywords in my resume?",
        answer:
          "Yes, when they describe real skills and experience. Artificial repetition can hurt readability and credibility.",
      },
      {
        question: "Does PDF work with ATS software?",
        answer:
          "PDF can work when text is selectable and the structure is simple. Scanned files or image-only documents can make parsing unreliable.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "ats-resume-basics",
    slug: "que-es-un-curriculum-ats",
    status: "published",
    title: "Qué es un currículum ATS y cómo prepararlo para sistemas de reclutamiento",
    description:
      "Entiende qué es un currículum ATS, cómo leen los sistemas de reclutamiento y cómo usar estructura clara, palabras clave reales y formato legible.",
    excerpt:
      "Una introducción práctica para candidatos que quieren pasar filtros ATS sin exagerar ni rellenar palabras clave.",
    category: "Currículum ATS",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "Qué es un currículum ATS y cómo se prepara?",
    locale: "es-ES",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "9 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Un currículum ATS está escrito y formateado para que un software de reclutamiento pueda leerlo con claridad. La base es estructura simple, palabras clave verdaderas de la vacante y texto seleccionable, sin inventar experiencia.",
    tags: ["currículum ATS", "palabras clave currículum", "Applicant Tracking System", "reclutamiento"],
    keyTakeaways: [
      "ATS significa Applicant Tracking System, software usado para organizar y leer candidaturas.",
      "Los diseños de una columna, texto seleccionable y secciones estándar reducen errores de lectura.",
      "Las palabras clave deben aparecer de forma natural dentro de experiencias reales.",
    ],
    faq: [
      {
        question: "Un currículum ATS tiene que ser sin diseño?",
        answer:
          "No. Lo importante es mantener jerarquía clara, texto seleccionable y secciones fáciles de interpretar.",
      },
      {
        question: "Puedo repetir palabras clave de la vacante?",
        answer:
          "Sí, si describen competencias y experiencias reales. La repetición artificial puede perjudicar la lectura humana.",
      },
      {
        question: "PDF funciona con ATS?",
        answer:
          "Puede funcionar cuando el texto es seleccionable y la estructura es simple. Archivos escaneados o con texto en imagen dificultan la lectura.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "simple-professional-resume",
    slug: "how-to-write-a-simple-professional-resume",
    status: "published",
    title: "How to write a simple professional resume: structure, examples and checklist",
    description:
      "Learn how to write a clean, professional resume with a clear structure, practical examples, common mistakes and an ATS-friendly checklist.",
    excerpt:
      "A practical guide for candidates who want a clear resume that recruiters can scan quickly.",
    category: "Formatting & Templates",
    cluster: "formatacao-legibilidade",
    searchIntent: "informational",
    primaryQuestion: "How do you write a simple professional resume?",
    locale: "en-US",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: ["ats-resume-basics", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "A simple professional resume should focus on clarity: direct contact details, a focused headline or summary, reverse-chronological experience, education and verified skills in a clean one-column file.",
    tags: ["simple resume", "professional resume", "resume format", "resume template"],
    keyTakeaways: [
      "Use a clean one-column layout instead of visual skill bars or image-based text.",
      "Align the summary and keywords with the role you actually want.",
      "Send a selectable-text PDF with a professional file name.",
    ],
    faq: [
      {
        question: "How long should a simple resume be?",
        answer:
          "One page is usually enough for early career candidates. Two pages can be appropriate when experience is extensive and relevant.",
      },
      {
        question: "Should I include a photo on my resume?",
        answer:
          "For many international corporate roles, a photo is not recommended unless the job or local market explicitly expects it.",
      },
      {
        question: "How do I write a resume with little experience?",
        answer:
          "Use academic projects, volunteer work, online courses and practical tasks that show responsibility and relevant skills.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
      {
        title: "Create your Europass CV",
        publisher: "Europass",
        url: "https://europass.europa.eu/en/create-europass-cv",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "simple-professional-resume",
    slug: "como-hacer-un-curriculum-simple-y-profesional",
    status: "published",
    title: "Cómo hacer un currículum simple y profesional: estructura, ejemplos y checklist",
    description:
      "Aprende a crear un currículum limpio y profesional con estructura clara, ejemplos prácticos, errores comunes y checklist compatible con ATS.",
    excerpt:
      "Una guía práctica para candidatos que quieren organizar su currículum de forma clara y fácil de revisar.",
    category: "Formato y Modelos",
    cluster: "formatacao-legibilidade",
    searchIntent: "informational",
    primaryQuestion: "Cómo hacer un currículum simple y profesional?",
    locale: "es-ES",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: ["ats-resume-basics", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Un currículum simple y profesional debe priorizar claridad: datos de contacto directos, puesto objetivo, resumen breve, experiencia en orden cronológico inverso, formación y habilidades verificables en un archivo limpio de una columna.",
    tags: ["currículum simple", "cómo hacer currículum", "modelo de currículum", "formato de currículum"],
    keyTakeaways: [
      "Prefiere un diseño de una columna y texto limpio en vez de barras o elementos visuales.",
      "Alinea resumen y palabras clave con el puesto que buscas.",
      "Envía un PDF con texto seleccionable y nombre profesional.",
    ],
    faq: [
      {
        question: "Cuál es el tamaño ideal para un currículum simple?",
        answer:
          "Una página suele ser suficiente para perfiles iniciales. Dos páginas pueden funcionar cuando la experiencia es extensa y relevante.",
      },
      {
        question: "Debo poner foto en el currículum?",
        answer:
          "Para muchas vacantes corporativas internacionales, la foto no se recomienda salvo que la vacante o el mercado local lo pida claramente.",
      },
      {
        question: "Cómo hacer currículum con poca experiencia?",
        answer:
          "Destaca proyectos académicos, voluntariado, cursos online y tareas prácticas que muestren responsabilidad y habilidades relevantes.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
      {
        title: "Create your Europass CV",
        publisher: "Europass",
        url: "https://europass.europa.eu/en/create-europass-cv",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "gupy-resume-screening",
    slug: "como-passar-na-gupy-dicas-curriculo",
    status: "published",
    title: "Como passar na Gupy: currículo com mais aderência para a triagem",
    description:
      "Entenda como a Gupy ordena perfis, como melhorar aderência sem burlar o sistema e como preparar currículo e cadastro com palavras-chave reais da vaga.",
    excerpt:
      "Dicas práticas para melhorar a leitura do currículo e o preenchimento do perfil na Gupy sem promessas falsas de aprovação automática.",
    category: "Gupy & Plataformas",
    cluster: "plataformas-recrutamento",
    searchIntent: "informational",
    primaryQuestion: "Como melhorar a aderência do currículo e do perfil na Gupy?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-ats-gupy",
    recommendedOn: ["/curriculo-ats-gupy", "/curriculo-com-ia"],
    relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Para melhorar sua aderência na Gupy, mantenha o perfil completo, use o mesmo idioma da vaga, descreva experiências com ferramentas e resultados, prefira estrutura simples e revise o arquivo importado. A Gupy organiza perfis por compatibilidade, mas a decisão final continua com pessoas recrutadoras.",
    tags: ["como passar na gupy", "gupy curriculo", "triagem gupy", "ats gupy"],
    keyTakeaways: [
      "A Gupy informa que sua tecnologia prioriza perfis aderentes, mas não elimina automaticamente candidatos apenas por palavra-chave.",
      "Perfil preenchido dentro da plataforma, habilidades e experiências claras pesam tanto quanto o arquivo anexado.",
      "Use termos da vaga no contexto de experiências reais, sem copiar a descrição inteira ou inventar competências.",
    ],
    faq: [
      {
        question: "A Gupy reprova automaticamente candidatos pelo currículo?",
        answer:
          "A própria Gupy afirma que sua ordenação não elimina automaticamente candidatos; ela prioriza perfis mais aderentes para análise do recrutador.",
      },
      {
        question: "Qual o melhor formato de arquivo para enviar na Gupy?",
        answer:
          "A Gupy recomenda DOC/DOCX para importação em alguns fluxos e, se for usar PDF, prefere modelos simples, como o PDF exportado do LinkedIn, sempre revisando os campos importados.",
      },
    ],
    sources: [
      {
        title: "Como funciona a ordenação da Gupy",
        publisher: "Gupy",
        url: "https://www.gupy.io/blog-do-emprego/como-funciona-a-ordenacao-da-gupy",
        accessedAt: "2026-07-24",
      },
      {
        title: "Veja dicas e boas práticas para o seu currículo na Gupy",
        publisher: "Gupy",
        url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "ai-resume-writing",
    slug: "como-usar-ia-para-fazer-curriculo",
    status: "published",
    title: "Como usar Inteligência Artificial para fazer currículo sem inventar dados",
    description:
      "Aprenda a usar IA para otimizar seu currículo com palavras-chave reais da vaga, sem inventar dados ou usar frases genéricas.",
    excerpt:
      "Guia prático para usar IA como assistente de redação, extração de palavras-chave e revisão, mantendo fatos, datas e experiências sob controle.",
    category: "Otimização & IA",
    cluster: "palavras-chave",
    searchIntent: "informational",
    primaryQuestion: "Como usar inteligência artificial para criar e adaptar um currículo?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-com-ia",
    recommendedOn: ["/curriculo-com-ia", "/canvas"],
    relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Use a inteligência artificial para ler a descrição da vaga, identificar palavras-chave essenciais e reformular suas realizações com verbos de ação impactantes, sempre garantindo que todas as informações permaneçam 100% verdadeiras.",
    tags: ["IA currículo", "ChatGPT currículo", "Gemini currículo", "otimização IA"],
    keyTakeaways: [
      "A IA atua como assistente de redação e organização semântica das suas experiências reais.",
      "Evite prompts genéricos que resultam em clichês corporativos vazios.",
      "Verifique sempre se a IA não alterou cargos ou datas de forma incorreta.",
    ],
    faq: [
      {
        question: "Recrutadores descobrem se o currículo foi feito com IA?",
        answer:
          "Se você usar IA para estruturar experiências reais com clareza, o recrutador verá um excelente currículo. O problema ocorre apenas quando IAs genéricas inventam dados ou usam jargões robóticos.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "ai-resume-writing",
    slug: "how-to-use-ai-to-write-a-resume",
    status: "published",
    title: "How to use AI to write a resume without inventing details",
    description:
      "Learn how to use AI to adapt your resume to a job description, extract keywords and improve wording while keeping facts, dates and experience accurate.",
    excerpt:
      "A practical guide to using AI as a writing assistant for resumes without hallucinated achievements or generic corporate language.",
    category: "Optimization & AI",
    cluster: "palavras-chave",
    searchIntent: "informational",
    primaryQuestion: "How can you use AI to write and adapt a resume safely?",
    locale: "en-US",
    commercialTarget: "/curriculo-com-ia",
    recommendedOn: ["/curriculo-com-ia", "/canvas"],
    relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "9 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Use AI to read the job description, identify important keywords and rewrite your real achievements with clearer action verbs, while checking that every title, date, tool and result remains true.",
    tags: ["AI resume", "ChatGPT resume", "resume keywords", "resume optimization"],
    keyTakeaways: [
      "AI should organize and improve your real experience, not invent your career history.",
      "Avoid generic prompts that create empty corporate clichés.",
      "Check line by line that AI did not change titles, dates, tools or outcomes.",
    ],
    faq: [
      {
        question: "Can recruiters tell if a resume used AI?",
        answer:
          "If AI helps you clarify real experience, the result can simply read as a strong resume. The problem is fabricated information or generic language you cannot defend.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "ai-resume-writing",
    slug: "como-usar-ia-para-crear-un-curriculum",
    status: "published",
    title: "Cómo usar IA para crear un currículum sin inventar datos",
    description:
      "Aprende a usar IA para adaptar tu currículum a una vacante, extraer palabras clave y mejorar el texto manteniendo hechos, fechas y experiencia bajo control.",
    excerpt:
      "Guía práctica para usar IA como asistente de redacción de currículum sin logros inventados ni frases genéricas.",
    category: "Optimización e IA",
    cluster: "palavras-chave",
    searchIntent: "informational",
    primaryQuestion: "Cómo usar IA para crear y adaptar un currículum de forma segura?",
    locale: "es-ES",
    commercialTarget: "/curriculo-com-ia",
    recommendedOn: ["/curriculo-com-ia", "/canvas"],
    relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "9 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Usa IA para leer la descripción de la vacante, identificar palabras clave importantes y reescribir tus logros reales con verbos de acción más claros, verificando que cargos, fechas, herramientas y resultados sigan siendo verdaderos.",
    tags: ["IA currículum", "ChatGPT currículum", "palabras clave currículum", "optimización de currículum"],
    keyTakeaways: [
      "La IA debe organizar y mejorar experiencias reales, no inventar trayectoria.",
      "Evita prompts genéricos que generan clichés corporativos vacíos.",
      "Revisa línea por línea que la IA no cambió cargos, fechas, herramientas o resultados.",
    ],
    faq: [
      {
        question: "Los reclutadores descubren si un currículum fue hecho con IA?",
        answer:
          "Si usas IA para aclarar experiencias reales, el resultado puede leerse como un buen currículum. El problema aparece con datos inventados o lenguaje genérico que no puedes defender.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "junior-developer-resume",
    slug: "curriculo-para-programador-junior",
    status: "published",
    title: "Currículo para Programador Júnior: como se destacar e conseguir entrevistas",
    description:
      "Veja como montar um currículo tech para desenvolvedor júnior. Aprenda a destacar stack, projetos no GitHub e competências técnicas.",
    excerpt:
      "Estratégias práticas para desenvolvedores iniciantes apresentarem tecnologias e projetos práticos no currículo.",
    category: "Carreira & Nichos",
    cluster: "carreira",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo para programador júnior sem experiência anterior?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-programador-junior",
    recommendedOn: ["/curriculo-programador-junior"],
    relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "No currículo para programador júnior, liste suas linguagens e frameworks em destaque no topo e descreva seus projetos práticos (pessoais ou acadêmicos) detalhando a stack utilizada e o problema resolvido em texto corrido.",
    tags: ["programador júnior", "currículo dev", "software engineer", "tecnologia"],
    keyTakeaways: [
      "Agrupe suas competências por categorias: Linguagens, Frameworks, Bancos de Dados e Ferramentas.",
      "Descreva projetos do GitHub no texto do currículo, pois robôs ATS não acessam links externos.",
      "Mantenha o foco na stack exigida no anúncio da vaga.",
    ],
    faq: [
      {
        question: "Devo colocar link do GitHub no currículo de dev?",
        answer:
          "Sim, coloque no cabeçalho. Porém, descreva também as tecnologias no corpo do texto para que o leitor ATS identifique as palavras-chave.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "internship-resume",
    slug: "curriculo-para-estagio-como-fazer",
    status: "published",
    title: "Currículo para estágio: como fazer sem experiência com exemplos",
    description:
      "Guia completo para estudantes universitários e técnicos montarem um currículo para estágio focado em potencial, projetos e formação.",
    excerpt:
      "Como transformar atividades acadêmicas, trabalhos em grupo e cursos em destaques profissionais no currículo de estágio.",
    category: "Carreira & Nichos",
    cluster: "carreira",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo para estágio de faculdade?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-para-estagio",
    recommendedOn: ["/curriculo-para-estagio"],
    relatedArticleIds: ["simple-professional-resume", "first-job-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "No currículo para estágio, coloque sua formação acadêmica e ano de conclusão em destaque no topo, inclua um objetivo direto para a área pretendida e valorize projetos acadêmicos, Empresa Júnior e cursos livres.",
    tags: ["currículo estágio", "estágio faculdade", "primeiro estágio", "universitário"],
    keyTakeaways: [
      "Destaque o ano e semestre de previsão de formatura na seção de educação.",
      "Inclua trabalhos relevantes da faculdade e participação em entidades estudantis.",
      "Mantenha o currículo objetivo e compacto em 1 página.",
    ],
    faq: [
      {
        question: "Recrutadores de estágio exigem experiência profissional?",
        answer:
          "Não. Programas de estágio buscam perfil proativo, capacidade de aprendizado e alinhamento acadêmico com a vaga.",
      },
    ],
    sources: [
      {
        title: "Lei nº 11.788, de 25 de setembro de 2008",
        publisher: "Presidência da República",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm",
        accessedAt: "2026-07-24",
      },
      {
        title: "Veja dicas e boas práticas para o seu currículo na Gupy",
        publisher: "Gupy",
        url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "career-change-resume",
    slug: "curriculo-para-transicao-de-carreira",
    status: "published",
    title: "Currículo para Transição de Carreira: como destacar habilidades transferíveis",
    description:
      "Aprenda a reestruturar seu currículo para mudar de profissão, destacando habilidades transferíveis e traduzindo experiências passadas.",
    excerpt:
      "Estratégias para profissionais experientes apresentarem sua bagagem de forma atraente ao migrar de setor.",
    category: "Carreira & Nichos",
    cluster: "carreira",
    searchIntent: "informational",
    primaryQuestion: "Como montar um currículo para mudar de área profissional?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-transicao-de-carreira",
    recommendedOn: ["/curriculo-transicao-de-carreira"],
    relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Para a transição de carreira, faça um resumo de perfil conectando sua bagagem anterior à nova área e reescreva a descrição dos cargos antigos usando o vocabulário e as competências transferíveis da nova profissão.",
    tags: ["transição de carreira", "mudar de área", "habilidades transferíveis", "novo emprego"],
    keyTakeaways: [
      "Identifique competências transversais como liderança, comunicação e gestão de processos.",
      "Construa um resumo de perfil transparente explicando o objetivo da mudança de setor.",
      "Alinhe os termos do currículo com as palavras-chave exigidas no novo mercado.",
    ],
    faq: [
      {
        question: "Devo apagar minhas experiências antigas ao mudar de área?",
        answer:
          "Não apague. Reformule as descrições para enfatizar as atividades e habilidades que possuem relevância no novo setor.",
      },
    ],
    sources: [
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
      {
        title: "Create your Europass CV",
        publisher: "Europass",
        url: "https://europass.europa.eu/en/create-europass-cv",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "english-resume",
    slug: "como-fazer-curriculo-em-ingles",
    status: "published",
    title: "Como fazer um currículo em inglês (Resume) para vagas internacionais",
    description:
      "Guia completo para elaborar um Resume em inglês no padrão internacional. Saiba o que omitir por compliance e veja lista de Action Verbs.",
    excerpt:
      "Regras de formatação, adaptação de termos e lista de verbos de ação para criar um currículo em inglês de alto impacto.",
    category: "Formatação & Modelos",
    cluster: "formatacao-legibilidade",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo em inglês no formato correto?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-em-ingles",
    recommendedOn: ["/curriculo-em-ingles"],
    relatedArticleIds: ["simple-professional-resume", "junior-developer-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Um currículo em inglês (Resume) deve ter de 1 a 2 páginas, omitir dados pessoais sensíveis (como foto, idade e estado civil) por leis de compliance, e iniciar cada ponto de experiência com um Action Verb no passado.",
    tags: ["currículo em inglês", "resume", "trabalho remoto", "vagas internacionais"],
    keyTakeaways: [
      "Omitir foto, idade, gênero e estado civil por conta de regras de anti-discriminação internacionais (EEO).",
      "Inicie bullet points com Action Verbs fortes (Led, Developed, Optimized, Managed).",
      "Adapte os nomes de cargos e cursos para os equivalentes corporativos em inglês.",
    ],
    faq: [
      {
        question: "Qual a diferença entre Resume e CV em inglês?",
        answer:
          "Nos EUA e Canadá, Resume é o documento curto de 1 a 2 páginas para vagas corporativas, enquanto CV é reservado para carreiras acadêmicas.",
      },
    ],
    sources: [
      {
        title: "Prohibited Employment Policies/Practices",
        publisher: "U.S. Equal Employment Opportunity Commission",
        url: "https://www.eeoc.gov/prohibited-employment-policiespractices",
        accessedAt: "2026-07-24",
      },
      {
        title: "Pre-Employment Inquiries and Gender",
        publisher: "U.S. Equal Employment Opportunity Commission",
        url: "https://www.eeoc.gov/pre-employment-inquiries-and-gender",
        accessedAt: "2026-07-24",
      },
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
  {
    articleId: "first-job-resume",
    slug: "curriculo-primeiro-emprego-sem-experiencia",
    status: "published",
    title: "Currículo primeiro emprego: modelo simples para quem não tem experiência",
    description:
      "Aprenda como fazer um currículo para primeiro emprego ou Jovem Aprendiz. Veja o que colocar, como estruturar e garantir sua oportunidade.",
    excerpt:
      "Passo a passo prático para jovens e iniciantes organizarem suas qualificações em um currículo atraente sem ter carteira assinada.",
    category: "Carreira & Nichos",
    cluster: "carreira",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo para primeiro emprego sem experiência?",
    locale: "pt-BR",
    commercialTarget: "/curriculo-primeiro-emprego",
    recommendedOn: ["/curriculo-primeiro-emprego"],
    relatedArticleIds: ["simple-professional-resume", "internship-resume"],
    publishedAt: "2026-07-24",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "10 min",
    authorName: "Genildo Burgos",
    heroAnswer:
      "Para o currículo de primeiro emprego ou Jovem Aprendiz, informe seu objetivo profissional direto, destaque sua escolaridade, inclua cursos livres de informática ou atendimento e mencione trabalhos voluntários ou atividades escolares.",
    tags: ["primeiro emprego", "jovem aprendiz", "currículo sem experiência", "modelo simples"],
    keyTakeaways: [
      "Informe objetivamente a vaga pretendida (ex: Auxiliar de Loja / Jovem Aprendiz).",
      "Valorize cursos profissionalizantes, trabalhos voluntários e idiomas.",
      "Envie sempre em formato PDF limpo e de fácil leitura.",
    ],
    faq: [
      {
        question: "O que colocar no objetivo para primeiro emprego?",
        answer:
          "Coloque uma frase simples citando a área desejada, por exemplo: 'Objetivo: Vaga de Jovem Aprendiz Administrativo ou Atendimento ao Cliente'.",
      },
    ],
    sources: [
      {
        title: "Aprendizagem Profissional",
        publisher: "Ministério do Trabalho e Emprego",
        url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/aprendizagem-profissional",
        accessedAt: "2026-07-24",
      },
      {
        title: "Lei nº 10.097, de 19 de dezembro de 2000",
        publisher: "Presidência da República",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l10097.htm",
        accessedAt: "2026-07-24",
      },
      {
        title: "Harvard College Guide to Creating a Strong Resume",
        publisher: "Harvard FAS Mignone Center for Career Success",
        url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        accessedAt: "2026-07-24",
      },
    ],
  },
] as const satisfies readonly BlogPost[];

export type BlogPostSlug = (typeof blogPosts)[number]["slug"];

export type BlogStaticParam = {
  slug: string;
};

export const BLOG_LOCALES = Object.keys(BLOG_LOCALE_CONFIG) as BlogLocale[];

export const BLOG_LOCALE_BASE_PATHS = {
  "pt-BR": BLOG_LOCALE_CONFIG["pt-BR"].hubPath,
  "en-US": BLOG_LOCALE_CONFIG["en-US"].hubPath,
  "es-ES": BLOG_LOCALE_CONFIG["es-ES"].hubPath,
} as const satisfies Record<BlogLocale, (typeof BLOG_LOCALE_CONFIG)[BlogLocale]["hubPath"]>;

export const BLOG_LOCALE_HUB_LABELS = {
  "pt-BR": {
    blogName: "Blog Applin",
    home: "Início",
    allGuides: "Todos os guias",
    searchPlaceholder: "Buscar guias por tema...",
    noResults: "Nenhum guia encontrado para os filtros selecionados.",
    clearFilters: "Limpar busca e filtros",
    featured: "Destaque Editorial",
    readFull: "Ler guia completo",
    read: "Ler guia",
    related: "Leituras relacionadas",
    quickAnswer: "Resposta rápida",
    keyTakeaways: "Principais conclusões",
    sources: "Fontes",
    faq: "Perguntas frequentes",
    publishedAt: "Publicado em",
    updatedAt: "Atualizado em",
    reviewedAt: "Revisado em",
    by: "Por",
    unavailable: "Tradução indisponível",
    ctaTitle: "Quer testar seu currículo contra uma vaga real?",
    ctaDescription: "Use o Applin para gerar preview, score ATS e uma versão otimizada do currículo.",
    ctaLabel: "Analisar currículo",
    hubToolEyebrow: "Ferramenta gratuita de análise",
    hubToolTitle: "Quer testar a compatibilidade do seu currículo contra uma vaga real?",
    hubToolDescription: "O Applin extrai a estrutura do seu currículo, avalia o alinhamento de palavras-chave ATS e sugere melhorias diretas.",
    hubToolLabel: "Analisar currículo grátis",
    languageVersions: "Versões do artigo por idioma",
    clearSearchAria: "Limpar busca",
    share: "Compartilhar",
    shareText: "Confira este artigo",
    copyLink: "Copiar link",
    copied: "Copiado!",
    authorAbout: "Sobre o autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Criador do Applin",
    authorBio:
      "Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.",
    authorLinkedinAria: "LinkedIn de",
  },
  "en-US": {
    blogName: "Applin Blog",
    home: "Home",
    allGuides: "All guides",
    searchPlaceholder: "Search guides by topic...",
    noResults: "No guides found for the selected filters.",
    clearFilters: "Clear search and filters",
    featured: "Editorial Pick",
    readFull: "Read full guide",
    read: "Read guide",
    related: "Related reads",
    quickAnswer: "Quick answer",
    keyTakeaways: "Key takeaways",
    sources: "Sources",
    faq: "Frequently asked questions",
    publishedAt: "Published on",
    updatedAt: "Updated on",
    reviewedAt: "Reviewed on",
    by: "By",
    unavailable: "Translation unavailable",
    ctaTitle: "Want to test your resume against a real job?",
    ctaDescription: "Use Applin to generate a preview, ATS score and an optimized resume version.",
    ctaLabel: "Analyze resume",
    hubToolEyebrow: "Free analysis tool",
    hubToolTitle: "Want to test how well your resume matches a real job?",
    hubToolDescription: "Applin extracts your resume structure, checks ATS keyword alignment and suggests direct improvements.",
    hubToolLabel: "Analyze resume for free",
    languageVersions: "Article language versions",
    clearSearchAria: "Clear search",
    share: "Share",
    shareText: "Read this article",
    copyLink: "Copy link",
    copied: "Copied!",
    authorAbout: "About the author",
    authorPhotoAlt: "Photo of",
    authorRole: "Applin creator",
    authorBio:
      "Created Applin to automate resume optimization and help candidates describe real experience with clarity, relevance and ATS compatibility.",
    authorLinkedinAria: "LinkedIn profile for",
  },
  "es-ES": {
    blogName: "Blog Applin",
    home: "Inicio",
    allGuides: "Todas las guías",
    searchPlaceholder: "Buscar guías por tema...",
    noResults: "No se encontraron guías para los filtros seleccionados.",
    clearFilters: "Limpiar búsqueda y filtros",
    featured: "Selección editorial",
    readFull: "Leer guía completa",
    read: "Leer guía",
    related: "Lecturas relacionadas",
    quickAnswer: "Respuesta rápida",
    keyTakeaways: "Principales conclusiones",
    sources: "Fuentes",
    faq: "Preguntas frecuentes",
    publishedAt: "Publicado el",
    updatedAt: "Actualizado el",
    reviewedAt: "Revisado el",
    by: "Por",
    unavailable: "Traducción no disponible",
    ctaTitle: "¿Quieres probar tu currículum contra una vacante real?",
    ctaDescription: "Usa Applin para generar una vista previa, puntuación ATS y una versión optimizada de tu currículum.",
    ctaLabel: "Analizar currículum",
    hubToolEyebrow: "Herramienta gratuita de análisis",
    hubToolTitle: "¿Quieres probar la compatibilidad de tu currículum con una vacante real?",
    hubToolDescription: "Applin extrae la estructura de tu currículum, evalúa la alineación con palabras clave ATS y sugiere mejoras concretas.",
    hubToolLabel: "Analizar currículum gratis",
    languageVersions: "Versiones del artículo por idioma",
    clearSearchAria: "Limpiar búsqueda",
    share: "Compartir",
    shareText: "Lee este artículo",
    copyLink: "Copiar enlace",
    copied: "Copiado",
    authorAbout: "Sobre el autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Creador de Applin",
    authorBio:
      "Creó Applin para automatizar la optimización de currículums y ayudar a candidatos a describir experiencias reales con claridad, relevancia y compatibilidad ATS.",
    authorLinkedinAria: "LinkedIn de",
  },
} as const satisfies Record<BlogLocale, Record<string, string>>;

export function isBlogLocale(value: string): value is BlogLocale {
  return BLOG_LOCALES.includes(value as BlogLocale);
}

export function getBlogHubPath(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].hubPath;
}

export function getBlogRoutePrefix(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].routePrefix;
}

export function getBlogHreflang(locale: BlogLocale): BlogHreflang {
  return BLOG_LOCALE_CONFIG[locale].hreflang;
}

export function getBlogOpenGraphLocale(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].openGraphLocale;
}

export function getLocalizedBlogCommercialDestination(target: BlogCommercialTarget, locale: BlogLocale): BlogCommercialDestination {
  // English and Spanish acquisition pages are not published yet; route international CTAs
  // to existing flows instead of linking to Portuguese-only marketing pages by default.
  return localizedCommercialDestinations[locale][target];
}

export function getBlogHubAlternates(): Record<BlogHreflang | "x-default", string> {
  const languages = Object.fromEntries(BLOG_LOCALES.map((locale) => [getBlogHreflang(locale), getBlogHubPath(locale)])) as Record<
    BlogHreflang,
    string
  >;

  return {
    ...languages,
    "x-default": getBlogHubPath(DEFAULT_BLOG_LOCALE),
  };
}

export function getPublishedBlogPosts(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts]
    .filter((post) => post.locale === locale && post.status === "published")
    .sort((current, next) => next.publishedAt.localeCompare(current.publishedAt));
}

export function getBlogPostBySlug(locale: BlogLocale, slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.locale === locale && post.slug === slug);
}

export function getBlogPostByArticleId(articleId: BlogArticleId, locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.articleId === articleId && post.locale === locale);
}

export function getPublishedTranslations(articleId: BlogArticleId, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return BLOG_LOCALES.map((locale) => getBlogPostByArticleId(articleId, locale, posts)).filter(
    (post): post is BlogPost => post?.status === "published",
  );
}

export function getBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogHubPath(post.locale)}/${post.slug}`;
}

export function getAbsoluteBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
}

export function getBlogAlternates(articleId: BlogArticleId, posts: readonly BlogPost[] = blogPosts): Partial<Record<BlogHreflang | "x-default", string>> {
  const translations = getPublishedTranslations(articleId, posts);
  const languages = Object.fromEntries(translations.map((post) => [getBlogHreflang(post.locale), getBlogPostUrl(post)])) as Partial<
    Record<BlogHreflang, string>
  >;
  const defaultPost = getBlogPostByArticleId(articleId, DEFAULT_BLOG_LOCALE, posts);

  if (defaultPost?.status === "published") {
    return { ...languages, "x-default": getBlogPostUrl(defaultPost) };
  }

  return languages;
}

export function getRelatedBlogPosts(post: BlogPost, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  if (post.status !== "published") {
    return [];
  }

  return post.relatedArticleIds
    .filter((articleId, index, articleIds) => articleId !== post.articleId && articleIds.indexOf(articleId) === index)
    .map((articleId) => getBlogPostByArticleId(articleId, post.locale, posts))
    .filter((relatedPost): relatedPost is BlogPost => relatedPost?.status === "published")
    .slice(0, 3);
}

export function getRecommendedBlogPosts(
  contextPath: BlogCommercialTarget,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return getPublishedBlogPosts(locale, posts)
    .filter((post) => post.recommendedOn.includes(contextPath))
    .slice(0, 3);
}

export function getBlogArticleOgImagePath(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogPostUrl(post)}/opengraph-image`;
}

export function getBlogStaticParams(locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(locale, posts).map((post) => ({ slug: post.slug }));
}

export function getPublishedBlogPostStaticParams(posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getBlogStaticParams(DEFAULT_BLOG_LOCALE, posts);
}

export function getBlogHubLastModified(locale: BlogLocale = DEFAULT_BLOG_LOCALE, posts: readonly BlogPost[] = blogPosts): string | undefined {
  return getPublishedBlogPosts(locale, posts)
    .map((post) => post.updatedAt)
    .sort((current, next) => next.localeCompare(current))[0];
}

export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isPublished = post.status === "published";
  const image = {
    url: isPublished ? getBlogArticleOgImagePath(post) : "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${post.title} | Blog Applin`,
  };

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: getBlogPostUrl(post),
      languages: getBlogAlternates(post.articleId),
    },
    robots: {
      index: isPublished,
      follow: true,
      googleBot: {
        index: isPublished,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: getBlogPostUrl(post),
      type: "article",
      siteName: "Applin",
      locale: getBlogOpenGraphLocale(post.locale),
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      section: post.category,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [image],
      creator: "Applin",
      site: "Applin",
    },
    creator: "Applin",
    publisher: "Applin",
  };
}

export function validateBlogRegistry(
  posts: readonly BlogPost[] = blogPosts,
  contentKeys: readonly string[] = [],
): BlogRegistryValidationResult {
  const errors: string[] = [];
  const localeSlugs = new Set<string>();
  const localeArticleIds = new Set<string>();
  const allArticleIds = new Set(posts.map((post) => post.articleId));
  const contentKeySet = new Set(contentKeys);
  const validLocaleSet = new Set<string>(BLOG_LOCALES);
  const articleIdSet = new Set<string>(BLOG_ARTICLE_IDS);
  const hreflangSet = new Set<string>();
  const hubPathSet = new Set<string>();
  const openGraphLocaleSet = new Set<string>();

  BLOG_LOCALES.forEach((locale) => {
    const config = BLOG_LOCALE_CONFIG[locale];

    if (hreflangSet.has(config.hreflang)) errors.push(`blog locale "${locale}": hreflang duplicado`);
    hreflangSet.add(config.hreflang);

    if (hubPathSet.has(config.hubPath)) errors.push(`blog locale "${locale}": hubPath duplicado`);
    hubPathSet.add(config.hubPath);

    if (openGraphLocaleSet.has(config.openGraphLocale)) errors.push(`blog locale "${locale}": openGraphLocale duplicado`);
    openGraphLocaleSet.add(config.openGraphLocale);

    if (config.hubPath !== `${config.routePrefix}/blog`) errors.push(`blog locale "${locale}": hubPath incoerente com routePrefix`);
  });

  posts.forEach((post) => {
    const prefix = `blog post "${post.locale}:${post.slug || "<empty>"}"`;
    const localeSlugKey = `${post.locale}:${post.slug}`;
    const localeArticleIdKey = `${post.locale}:${post.articleId}`;
    const contentKey = `${post.articleId}:${post.locale}`;

    if (localeSlugs.has(localeSlugKey)) errors.push(`${prefix}: locale + slug duplicado`);
    localeSlugs.add(localeSlugKey);

    if (localeArticleIds.has(localeArticleIdKey)) errors.push(`${prefix}: articleId duplicado no mesmo locale`);
    localeArticleIds.add(localeArticleIdKey);

    if (!post.articleId || !kebabCasePattern.test(post.articleId)) errors.push(`${prefix}: articleId invalido`);
    if (!articleIdSet.has(post.articleId)) errors.push(`${prefix}: articleId fora de BLOG_ARTICLE_IDS`);
    if (!validLocaleSet.has(post.locale)) errors.push(`${prefix}: locale invalido`);
    if (!kebabCasePattern.test(post.slug)) errors.push(`${prefix}: slug deve usar kebab-case`);
    if (!post.title.trim()) errors.push(`${prefix}: title vazio`);
    if (!post.description.trim()) errors.push(`${prefix}: description vazia`);
    if (!post.heroAnswer.trim()) errors.push(`${prefix}: heroAnswer vazio`);
    if (!post.cluster) errors.push(`${prefix}: cluster ausente`);
    if (!post.searchIntent) errors.push(`${prefix}: searchIntent ausente`);
    if (!isValidDate(post.publishedAt)) errors.push(`${prefix}: publishedAt deve estar em YYYY-MM-DD`);
    if (!isValidDate(post.updatedAt)) errors.push(`${prefix}: updatedAt deve estar em YYYY-MM-DD`);
    if (post.reviewedAt && !isValidDate(post.reviewedAt)) errors.push(`${prefix}: reviewedAt deve estar em YYYY-MM-DD`);
    if (isValidDate(post.publishedAt) && isValidDate(post.updatedAt) && post.updatedAt < post.publishedAt) {
      errors.push(`${prefix}: updatedAt anterior a publishedAt`);
    }
    if (post.reviewedAt && isValidDate(post.reviewedAt) && isValidDate(post.updatedAt) && post.reviewedAt < post.updatedAt) {
      errors.push(`${prefix}: reviewedAt anterior a updatedAt`);
    }
    if (!validCommercialTargets.includes(post.commercialTarget)) errors.push(`${prefix}: commercialTarget invalido`);

    post.recommendedOn.forEach((path) => {
      if (!validCommercialTargets.includes(path)) errors.push(`${prefix}: recommendedOn invalido (${path})`);
    });

    const relatedArticleIds = new Set<string>();
    post.relatedArticleIds.forEach((relatedArticleId) => {
      if (relatedArticleId === post.articleId) errors.push(`${prefix}: relatedArticleIds relaciona o artigo consigo mesmo`);
      if (relatedArticleIds.has(relatedArticleId)) errors.push(`${prefix}: relatedArticleIds duplicado (${relatedArticleId})`);
      if (!allArticleIds.has(relatedArticleId)) errors.push(`${prefix}: relatedArticleId inexistente (${relatedArticleId})`);
      relatedArticleIds.add(relatedArticleId);
    });

    if (post.status === "published" && !contentKeySet.has(contentKey)) {
      errors.push(`${prefix}: artigo published sem conteudo registrado`);
    }
    if (post.status === "published" && (!post.cluster || !post.searchIntent)) {
      errors.push(`${prefix}: artigo published sem cluster ou intencao definida`);
    }

    if (validLocaleSet.has(post.locale)) {
      const url = getBlogPostUrl(post);
      if (!url.endsWith(`/${post.slug}`) || !url.startsWith(getBlogHubPath(post.locale))) {
        errors.push(`${prefix}: canonical e URL incoerentes`);
      }
    }

    Object.entries(getBlogAlternates(post.articleId, posts)).forEach(([alternateLocale, href]) => {
      if (alternateLocale === "x-default") return;
      const alternatePost = posts.find((candidate) => getBlogHreflang(candidate.locale) === alternateLocale && getBlogPostUrl(candidate) === href);
      if (!alternatePost || alternatePost.status !== "published") {
        errors.push(`${prefix}: alternate aponta para draft ou traducao inexistente (${alternateLocale})`);
      }
    });
  });

  contentKeys.forEach((contentKey) => {
    const [articleId, locale] = contentKey.split(":");
    if (!articleId || !locale || !validLocaleSet.has(locale) || !posts.some((post) => post.articleId === articleId && post.locale === locale)) {
      errors.push(`blog content "${contentKey}": conteudo localizado orfao`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

function isValidDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
