interface FAQItem {
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  context: string;
  initials: string;
  text: string;
  imageSrc?: string;
  photoUrl?: string;
  imageAlt?: string;
  linkedinUrl?: string;
  result?: string;
}

/** Perguntas adicionais para páginas de landing segmentadas. */
export const faqVariantExtras: Record<string, FAQItem[]> = {
  estagio: [
    {
      question: "Funciona sem experiência profissional?",
      answer: "Sim. A Applin transforma projetos acadêmicos, trabalhos voluntários, cursos e atividades extracurriculares em bullet points profissionais que mostram seu potencial para a vaga de estágio.",
    },
    {
      question: "Posso usar projetos da faculdade?",
      answer: "Com certeza. Projetos acadêmicos, TCCs, iniciação científica e até trabalhos relevantes de disciplinas podem ser formatados como experiência relevante para vagas de estágio.",
    },
  ],
  junior: [
    {
      question: "Funciona para quem só tem projetos pessoais?",
      answer: "Sim. A IA sabe formatar projetos pessoais, contribuições open source e freelances como experiência técnica relevante — usando a linguagem que tech recruiters esperam ver.",
    },
    {
      question: "Meu GitHub substitui o currículo?",
      answer: "Não. O ATS não acessa links externos. As keywords da stack precisam estar explícitas no corpo do currículo. A Applin garante que suas tecnologias apareçam no formato correto.",
    },
  ],
  gupy: [
    {
      question: "A Applin funciona especificamente para a Gupy?",
      answer: "Sim. A Applin gera um currículo com texto limpo, livre de tabelas, imagens ou colunas complexas que costumam travar os parsers da Gupy e Kenoby. A IA também mapeia as palavras-chave exatas da descrição da vaga.",
    },
    {
      question: "Meu match na Gupy vai subir?",
      answer: "O match da Gupy é calculated pela aderência entre seu currículo e a descrição da vaga. Ao alinhar keywords e reformular experiências para a linguagem da vaga, a tendência é de aumento significativo no score.",
    },
  ],
  tech: [
    {
      question: "Qual modelo de IA é usado?",
      answer: "A engine usa Google Gemini para extração semântica de keywords, classificação de requisitos e reescrita contextual. O scoring é proprietário e combina keyword match, cobertura de seções e relevância semântica.",
    },
    {
      question: "O output é ATS-safe?",
      answer: "Sim. O PDF é renderizado via Gotenberg (Puppeteer) com estrutura semântica limpa: headings hierárquicos, texto seleccionável, sem imagens de texto, sem colunas CSS complexas. Parsers de ATS extraem todos os campos corretamente.",
    },
    {
      question: "Posso integrar via API?",
      answer: "No momento a Applin opera como produto end-user. Uma API pública para integração com ATS ou plataformas de recrutamento está no roadmap, mas sem data definida.",
    },
  ],
  transicao: [
    {
      question: "Como a IA ajuda se eu não tenho experiência na nova área?",
      answer: "Ela analisa sua trajetória e destaca suas competências transferíveis (como liderança, organização e projetos) e reformula as descrições dos seus cargos antigos usando termos que façam sentido para o novo setor.",
    },
    {
      question: "O robô de triagem (ATS) vai me descartar pelo meu histórico antigo?",
      answer: "Não, pois a IA traduz o vocabulário técnico antigo para a terminologia atualizada da sua nova profissão, alinhando suas conquistas anteriores aos requisitos exigidos no novo mercado.",
    },
  ],
  ingles: [
    {
      question: "O currículo em inglês é apenas traduzido literalmente?",
      answer: "Não. A IA faz uma adaptação técnica profunda de cargos e realizações para termos corporativos nativos (action verbs) comuns no mercado internacional, além de ajustar todo o formato ao padrão exigido fora do Brasil.",
    },
    {
      question: "O currículo segue as normas de contratação de países como EUA e UK?",
      answer: "Sim. O formato gerado remove campos pessoais que violam as regras de compliance e discriminação internacionais (como foto, estado civil, idade ou gênero), evitando descarte automático pelas empresas estrangeiras.",
    },
  ],
  "primeiro-emprego": [
    {
      question: "Como a IA ajuda se eu nunca trabalhei antes?",
      answer: "A Applin destaca seus projetos escolares, cursos, voluntariados e competências técnicas e comportamentais relevantes, organizando-os em um formato profissional que valoriza seu potencial para vagas de entrada.",
    },
    {
      question: "Como a IA descobre as palavras-chave da vaga?",
      answer: "Ela analisa detalhadamente a descrição da vaga fornecida e extrai os termos técnicos e competências mais importantes, correlacionando-os diretamente com as atividades que você já realizou nos seus estudos.",
    },
  ],
};

export const testimonials: TestimonialItem[] = [
  {
    id: "dimas-casemiro",
    name: "Dimas Casemiro",
    role: "",
    context: "Desenvolvedor Backend",
    initials: "DC",
    text: "Usei a Applin para adaptar meu currículo para uma vaga de estágio em marketing. **O texto ficou mais alinhado com as responsabilidades da vaga** e eu apliquei com mais segurança.",
    imageSrc: "/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg",
    imageAlt: "Foto de Dimas Casemiro",
    linkedinUrl: "https://www.linkedin.com/in/dimasnet/",
  },
  {
    id: "gabriel-silva",
    name: "Gabriel Silva",
    role: "",
    context: "Desenvolvedor de Software",
    initials: "GS",
    text: "Para meu primeiro estágio, eu não sabia o que destacar. **A Applin organizou cursos, projetos e atividades acadêmicas em um currículo mais claro** e profissional.",
    imageSrc: "/testimonials/prova-applin/gabriel-silva-desenvolvedor-de-software.jpeg",
    imageAlt: "Foto de Gabriel Silva",
    linkedinUrl: "https://www.linkedin.com/in/gabriel-silva-software/",
  },
  {
    id: "vitor-silvestre",
    name: "Vitor Silvestre",
    role: "",
    context: "Estagiário de Engenharia de Dados",
    initials: "VS",
    text: "Adaptei para uma vaga de dados júnior e percebi que eu ignorava termos importantes da descrição. **A Applin mostrou o que priorizar** no resumo e nas experiências.",
    imageSrc: "/testimonials/prova-applin/vitor-silvestre-estagiagio-engenharia-de-dados.jpeg",
    imageAlt: "Foto de Vitor Silvestre",
    linkedinUrl: "https://www.linkedin.com/in/vitorsilvestre1/",
  },
  {
    id: "paula-andreza",
    name: "Paula Andreza",
    role: "",
    context: "Engenheira de Alimentos",
    initials: "PA",
    text: "Eu estava em transição da área de saúde para engenharia de alimentos e o meu currículo tinha focos genéricos. **A Applin me ajudou a conectar minha trajetória com a vaga** e a enviar versões mais direcionadas.",
    imageSrc: "/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg",
    imageAlt: "Foto de Paula Andreza",
    linkedinUrl: "https://www.linkedin.com/in/paula-andreza-6536ab310/",
  },
  {
    id: "mariana-v",
    name: "Mariana V.",
    role: "",
    context: "Transição de Carreira",
    initials: "MV",
    text: "Eu estava perdida tentando mudar de área, meu currículo antigo não chamava atenção de ninguém. Com o Applin, consegui **mostrar o que eu já sabia fazer de um jeito que a nova área pedia**. Depois de meses travada, finalmente fui chamada pra uma entrevista!",
    imageSrc: "/testimonials/marina-v.jpg",
    imageAlt: "Foto de Mariana V.",
    result: "Resultado relatado: chamada para entrevista",
  },
  {
    id: "camila-rocha",
    name: "Camila Rocha",
    role: "",
    context: "Assistente Administrativo",
    initials: "CR",
    text: "Quem usa a Gupy sabe a frustração que é enviar dezenas de currículos e só receber reprovação automática. O jogo mudou quando usei o Applin para **ajustar as palavras-chave que o sistema procurava**. Meu currículo passou da triagem e me ligaram pra entrevista!",
    imageSrc: "/testimonials/camila-r.webp",
    imageAlt: "Foto de Camila Rocha",
    linkedinUrl: "",
    result: "Resultado relatado: passou na triagem e recebeu ligação para entrevista",
  },
];
