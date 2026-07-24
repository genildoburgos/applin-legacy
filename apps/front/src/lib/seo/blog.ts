import type { Metadata } from "next";

export type BlogPostStatus = "draft" | "published";
export type BlogSearchIntent = "informational" | "commercial-investigation";
export type BlogLocale = "pt-BR" | "en-US" | "es";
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
  relatedSlugs: readonly string[];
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

const BLOG_ARTICLE_OG_IMAGE_BASE_PATH = "/blog";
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

export const blogPosts = [
  {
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "como-passar-na-gupy-dicas-curriculo", "como-usar-ia-para-fazer-curriculo"],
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
    relatedSlugs: ["curriculo-ats-o-que-e", "curriculo-primeiro-emprego-sem-experiencia"],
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
    relatedSlugs: ["curriculo-ats-o-que-e", "como-fazer-curriculo-simples-e-profissional"],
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
    relatedSlugs: ["curriculo-ats-o-que-e", "como-fazer-curriculo-simples-e-profissional"],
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "como-usar-ia-para-fazer-curriculo"],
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "curriculo-primeiro-emprego-sem-experiencia"],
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "como-usar-ia-para-fazer-curriculo"],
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "curriculo-para-programador-junior"],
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
    relatedSlugs: ["como-fazer-curriculo-simples-e-profissional", "curriculo-para-estagio-como-fazer"],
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

export function getPublishedBlogPosts(posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts]
    .filter((post) => post.status === "published")
    .sort((current, next) => next.publishedAt.localeCompare(current.publishedAt));
}

export function getBlogPostBySlug(slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  const post = getBlogPostBySlug(slug, posts);

  if (!post || post.status !== "published") {
    return [];
  }

  return post.relatedSlugs
    .filter((relatedSlug, index, slugs) => relatedSlug !== slug && slugs.indexOf(relatedSlug) === index)
    .map((relatedSlug) => getBlogPostBySlug(relatedSlug, posts))
    .filter((relatedPost): relatedPost is BlogPost => relatedPost?.status === "published")
    .slice(0, 3);
}

export function getRecommendedBlogPosts(contextPath: BlogCommercialTarget, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return getPublishedBlogPosts(posts)
    .filter((post) => post.recommendedOn.includes(contextPath))
    .slice(0, 3);
}

export function getBlogPostUrl(post: Pick<BlogPost, "slug">): string {
  return `${BLOG_CANONICAL_URL}/${post.slug}`;
}

export function getBlogArticleOgImagePath(post: Pick<BlogPost, "slug">): string {
  return `${BLOG_ARTICLE_OG_IMAGE_BASE_PATH}/${post.slug}/opengraph-image`;
}

export function getPublishedBlogPostStaticParams(posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(posts).map((post) => ({ slug: post.slug }));
}

export function getBlogHubLastModified(posts: readonly BlogPost[] = blogPosts): string | undefined {
  return getPublishedBlogPosts(posts)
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
      canonical: `/blog/${post.slug}`,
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
      url: `/blog/${post.slug}`,
      type: "article",
      siteName: "Applin",
      locale: post.locale.replace("-", "_"),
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
  contentSlugs: readonly string[] = [],
): BlogRegistryValidationResult {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const allSlugs = new Set(posts.map((post) => post.slug));
  const contentSlugSet = new Set(contentSlugs);

  posts.forEach((post) => {
    const prefix = `blog post "${post.slug || "<empty>"}"`;

    if (slugs.has(post.slug)) {
      errors.push(`${prefix}: slug duplicado`);
    }
    slugs.add(post.slug);

    if (!kebabCasePattern.test(post.slug)) {
      errors.push(`${prefix}: slug deve usar kebab-case`);
    }
    if (!post.title.trim()) {
      errors.push(`${prefix}: title vazio`);
    }
    if (!post.description.trim()) {
      errors.push(`${prefix}: description vazia`);
    }
    if (!post.heroAnswer.trim()) {
      errors.push(`${prefix}: heroAnswer vazio`);
    }
    if (!post.cluster) {
      errors.push(`${prefix}: cluster ausente`);
    }
    if (!post.searchIntent) {
      errors.push(`${prefix}: searchIntent ausente`);
    }
    if (!isValidDate(post.publishedAt)) {
      errors.push(`${prefix}: publishedAt deve estar em YYYY-MM-DD`);
    }
    if (!isValidDate(post.updatedAt)) {
      errors.push(`${prefix}: updatedAt deve estar em YYYY-MM-DD`);
    }
    if (post.reviewedAt && !isValidDate(post.reviewedAt)) {
      errors.push(`${prefix}: reviewedAt deve estar em YYYY-MM-DD`);
    }
    if (isValidDate(post.publishedAt) && isValidDate(post.updatedAt) && post.updatedAt < post.publishedAt) {
      errors.push(`${prefix}: updatedAt anterior a publishedAt`);
    }
    if (post.reviewedAt && isValidDate(post.reviewedAt) && isValidDate(post.updatedAt) && post.reviewedAt < post.updatedAt) {
      errors.push(`${prefix}: reviewedAt anterior a updatedAt`);
    }
    if (!validCommercialTargets.includes(post.commercialTarget)) {
      errors.push(`${prefix}: commercialTarget invalido`);
    }

    post.recommendedOn.forEach((path) => {
      if (!validCommercialTargets.includes(path)) {
        errors.push(`${prefix}: recommendedOn invalido (${path})`);
      }
    });

    const relatedSlugs = new Set<string>();
    post.relatedSlugs.forEach((relatedSlug) => {
      if (relatedSlug === post.slug) {
        errors.push(`${prefix}: relatedSlugs relaciona o artigo consigo mesmo`);
      }
      if (relatedSlugs.has(relatedSlug)) {
        errors.push(`${prefix}: relatedSlugs duplicado (${relatedSlug})`);
      }
      if (!allSlugs.has(relatedSlug)) {
        errors.push(`${prefix}: relatedSlug inexistente (${relatedSlug})`);
      }
      relatedSlugs.add(relatedSlug);
    });

    if (post.status === "published" && !contentSlugSet.has(post.slug)) {
      errors.push(`${prefix}: artigo published sem conteudo registrado`);
    }
    if (post.status === "published" && (!post.cluster || !post.searchIntent)) {
      errors.push(`${prefix}: artigo published sem cluster ou intencao definida`);
    }
  });

  contentSlugs.forEach((contentSlug) => {
    if (!allSlugs.has(contentSlug)) {
      errors.push(`blog content "${contentSlug}": conteudo registrado sem artigo correspondente`);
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
