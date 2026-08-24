import type { LucideIcon } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";

// Type Interfaces

export interface ComoFuncionaStep {
  number: string;
  title: string;
  description: string;
}

export interface AuthorityBlockConfig {
  heading: string;
  platforms: string[];
  supportingText: string;
  disclaimer: string;
}

export interface GuaranteeItem {
  icon: string;
  text: string;
}

export interface GuaranteesBlockConfig {
  items: GuaranteeItem[];
  support: {
    imageSrc: string;
    text: string;
    whatsAppUrl: string;
  };
}


export interface FAQItem {
  question: string;
  answer: string;
}

export interface PainCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface MetricItem {
  value: string;
  description: string;
}

export interface AudienceCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface ChecklistItem {
  text: string;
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
}

// DorSection Content (Seção 3)

export const dorContent = {
  headline: "Você tem experiência. O problema pode ser como ela aparece no currículo.",
  description: "Um currículo confuso, genérico ou desatualizado pode esconder justamente o que você sabe fazer.",
  closingPhrase: "Se a empresa usa sistemas automáticos de triagem, o Applin também analisa a compatibilidade do currículo com a vaga.",
};

export interface DorVariantContent {
  headline: string;
  description: string;
  closingPhrase: string;
  pains: { title: string; description: string }[];
}

export const dorVariants: Record<string, DorVariantContent> = {
  default: {
    headline: "Você tem experiência. O problema pode ser como ela aparece no currículo.",
    description: "Um currículo confuso, genérico ou desatualizado pode esconder justamente o que você sabe fazer.",
    closingPhrase: "Se a empresa usa sistemas automáticos de triagem, o Applin também analisa a compatibilidade do currículo com a vaga.",
    pains: [
      {
        title: "Sua experiência pode valer mais do que parece",
        description: "Trabalhou por conta própria, fez bicos, prestou serviços ou passou muitos anos na mesma profissão? Tudo isso pode virar experiência profissional quando apresentado com clareza e verdade.",
      },
      {
        title: "Cada vaga procura coisas diferentes",
        description: "Um currículo para eletricista não precisa destacar as mesmas informações que um currículo para vendedor, motorista, cuidador ou auxiliar administrativo.",
      },
      {
        title: "O recrutador precisa entender você rapidamente",
        description: "O Applin organiza suas informações e coloca em destaque o que tem mais relação com o trabalho que você procura.",
      },
    ],
  },
  facebook: {
    headline: "Por que você não é chamado para entrevistas?",
    description: "Seu currículo atual pode não estar comunicando o que a empresa precisa ouvir para te contratar.",
    closingPhrase: "A boa notícia: adaptar leva menos de 3 minutos.",
    pains: [
      {
        title: "Currículos genéricos são ignorados",
        description: "Empresas recebem centenas de candidaturas iguais. Sem personalização, você vira mais um na pilha.",
      },
      {
        title: "Robôs filtram antes do RH ler",
        description: "A maioria das empresas usa sistemas automáticos (ATS) que descartam currículos sem as palavras-chave certas.",
      },
      {
        title: "Você pode resolver isso agora",
        description: "Adaptar seu currículo para cada vaga é o passo mais simples para sair da invisibilidade — e demora minutos.",
      },
    ],
  },
  instagram: {
    headline: "Seu currículo pode estar travando entrevistas.",
    description: "Se ele não fala a linguagem da vaga, palavras-chave e resultados relevantes ficam invisíveis para o recrutador — e para o sistema ATS.",
    closingPhrase: "Ele foi escrito para esta vaga ou só reaproveitado?",
    pains: [
      {
        title: "Cada vaga procura coisas diferentes",
        description: "Duas vagas com o mesmo cargo podem pedir ferramentas, habilidades e responsabilidades completamente diferentes.",
      },
      {
        title: "O ATS procura sinais de compatibilidade",
        description: "Sistemas de triagem podem analisar palavras-chave, estrutura e aderência entre seu currículo e a descrição da vaga.",
      },
      {
        title: "O recrutador decide rápido",
        description: "Um currículo adaptado ajuda o recrutador a entender em poucos segundos por que você combina com aquela oportunidade.",
      },
    ],
  },
  whatsapp: {
    headline: "Pare de enviar o mesmo currículo para todas as vagas.",
    description: "Quando você reaproveita o mesmo arquivo, deixa de mostrar a aderência que o recrutador espera ver naquela oportunidade.",
    closingPhrase: "Cada vaga compartilhada merece uma versão adaptada.",
    pains: [
      {
        title: "O contexto da vaga se perde",
        description: "Mensagens em grupos e conversas chegam rápido, mas o currículo genérico não responde aos requisitos específicos anunciados.",
      },
      {
        title: "Competências certas ficam escondidas",
        description: "Você pode ter experiência compatível, mas ela precisa aparecer com as palavras usadas pela empresa.",
      },
      {
        title: "Velocidade sem adaptação custa entrevistas",
        description: "Enviar rápido ajuda, mas enviar um currículo alinhado aumenta a chance de ser entendido na primeira leitura.",
      },
    ],
  },
  google: {
    headline: "Seu currículo precisa vencer os filtros ATS.",
    description: "Quem busca vagas no Google compete com muitos candidatos. Se o currículo não usa os termos certos, o sistema pode te descartar antes da entrevista.",
    closingPhrase: "Otimize para a vaga antes de enviar a candidatura.",
    pains: [
      {
        title: "Busca alta, concorrência alta",
        description: "Vagas encontradas no Google costumam receber muitos candidatos em pouco tempo.",
      },
      {
        title: "O ATS procura palavras-chave",
        description: "Sistemas de triagem comparam seu currículo com a descrição da vaga e priorizam sinais de aderência.",
      },
      {
        title: "Currículo genérico perde força",
        description: "Mesmo uma boa experiência pode parecer fraca quando não está conectada aos requisitos daquela oportunidade.",
      },
    ],
  },
  linkedin: {
    headline: "Por que suas candidaturas no LinkedIn não geram retorno?",
    description: "A vaga existe, seu perfil é compatível, mas o ATS não consegue mapear a aderência — porque seu currículo foi escrito para outra vaga.",
    closingPhrase: "Cada vaga do LinkedIn merece um currículo dedicado.",
    pains: [
      {
        title: "O LinkedIn facilita aplicar — mas não garante ser visto",
        description: "O 'Candidatura Simplificada' incentiva volume, mas empresas usam ATS para filtrar quem realmente se encaixa.",
      },
      {
        title: "Keywords mudam de vaga para vaga",
        description: "Mesmo cargos iguais em empresas diferentes pedem termos, ferramentas e competências distintas.",
      },
      {
        title: "O recrutador vê dezenas de perfis similares",
        description: "Seu currículo precisa evidenciar aderência específica logo nos primeiros segundos de leitura.",
      },
    ],
  },
  reddit: {
    headline: "O principal vilão das candidaturas é a formatação.",
    description: "Seu CV pode ser excelente e ainda ser filtrado se o parser do ATS não conseguir extrair os campos corretamente.",
    closingPhrase: "Fix rápido: keyword alignment + formato clean.",
    pains: [
      {
        title: "A leitura dos robôs é simples",
        description: "A maioria dos sistemas usa regex e heurísticas simples. Layouts complexos, colunas e ícones quebram a extração.",
      },
      {
        title: "Sem palavras-chave, sem entrevista",
        description: "Se a JD pede 'Python' e seu CV diz 'desenvolvimento em linguagem interpretada', o match não acontece.",
      },
      {
        title: "Candidatos menos experientes passam na frente",
        description: "Quem otimiza keywords e formato passa na frente — mesmo com menos experiência real que você.",
      },
    ],
  },
  gupy: {
    headline: "A triagem da Gupy segue critérios algorítmicos.",
    description: "O match que você vê no painel é calculado por NLP. Se seu currículo não usa os mesmos termos da vaga, o score cai — independente da sua experiência.",
    closingPhrase: "Passe na triagem alinhando as palavras-chave certas.",
    pains: [
      {
        title: "Score baixo te deixa no fim da fila",
        description: "A Gupy ordena candidatos por aderência. Com 40-50% de match, você está no final da fila do recrutador.",
      },
      {
        title: "Cada vaga tem um vocabulário diferente",
        description: "Mesmo empresas do mesmo setor descrevem requisitos de formas distintas. Copiar o mesmo CV não funciona.",
      },
      {
        title: "Formatos complexos quebram o sistema",
        description: "Tabelas, imagens e layouts do Canva confundem o parser da Gupy. Você perde pontos antes mesmo da análise de conteúdo.",
      },
    ],
  },
  junior: {
    headline: "A bolha Junior é real, mas você pode superá-la.",
    description: "Empresas pedem 'experiência' até para vagas iniciais. O segredo é mostrar que você domina a stack — usando a linguagem exata que o tech recruiter procura.",
    closingPhrase: "A diferença entre ser chamado ou não está na forma como você apresenta o que já sabe.",
    pains: [
      {
        title: "Exigências altas para vagas iniciais",
        description: "A descrição parece impossível, mas o recrutador sabe que nem tudo é obrigatório. O truque é mostrar alinhamento parcial bem formatado.",
      },
      {
        title: "Portfólio não substitui currículo",
        description: "O ATS não lê seu GitHub. Se as keywords da stack não estiverem no CV, você é filtrado antes de alguém ver seus projetos.",
      },
      {
        title: "O currículo genérico perde espaço",
        description: "Outros candidatos estão adaptando o CV para cada vaga. Se você envia o mesmo para todas, perde na triagem.",
      },
    ],
  },
};

// ProofOfValueSection Content (Seção 4)

export const proofOfValueContent = {
  headline:
    "Adaptar o currículo muda a forma como você compete por uma vaga.",
};

export const metricItems: MetricItem[] = [
  {
    value: "Até 3 minutos",
    description: "para gerar uma versão adaptada para uma vaga específica.",
  },
  {
    value: "1 vaga = 1 currículo",
    description:
      "pare de enviar a mesma versão para todas as oportunidades.",
  },
  {
    value: "Relatório de Compatibilidade",
    description: "veja instantaneamente quais requisitos da vaga você já preenche.",
  },
  {
    value: "Dicas de Pontos Fortes",
    description: "recomendações práticas do que destacar no currículo ou entrevista.",
  },
];

// AudienceSection Content (Seção 7)

export const audienceContent = {
  headline:
    "Pouca experiência? Sem problema.",
  description:
    "A IA valoriza o que você já construiu, sem inventar nada.",
  closingPhrase:
    "Apresente suas conquistas reais da melhor forma.",
};

// MessageReinforcementSection Content (Seção 9)

export const reinforcementContent = {
  headline: "Checklist antes de enviar",
  description:
    "Confirme se seu currículo está alinhado à vaga e legível para o robô do RH (ATS). É grátis checar — você só paga para baixar.",
  ctaLabel: "Testar grátis agora →",
  ctaHref: "/servicos",
};

export const reinforcementChecklist: ChecklistItem[] = [
  { text: "Meu currículo menciona as palavras-chave da vaga?" },
  { text: "Minhas experiências estão alinhadas ao cargo?" },
  { text: "Meu texto está claro e profissional?" },
  { text: "Estou enviando uma versão específica para esta vaga?" },
];

// SocialProofBar Content (Seção 2)

export const socialProofContent = {
  label:
    "Currículo pronto para passar pelos sistemas mais usados no Brasil:",
  platforms: [
    "Gupy",
    "LinkedIn",
    "InfoJobs",
    "Kenoby",
    "Catho",
    "Vagas.com",
    "Sólides",
  ],
};

// CtaFinalSection Content (Seção 11)

export const ctaFinalContent = {
  headline: "Teste grátis. Pague só se gostar.",
  description:
    "Cole a vaga, envie seu currículo e veja o resultado antes de qualquer pagamento. Sem cadastro, sem assinatura.",
  ctaLabel: "Testar grátis agora →",
  supportingText:
    `Preview e análise gratuitos. Apenas ${MICRO_SAAS_PRICE_LABEL} para liberar PDF + DOCX no seu e-mail.`,
};

// FAQ Content (Seção 10)

export const faqQuestions: FAQItem[] = [
  {
    question: "É de graça?",
    answer: "A análise completa e a otimização por IA são gratuitas. Você vê o resultado na tela antes de qualquer compromisso. Só existe custo se você decidir baixar os arquivos prontos no final.",
  },
  {
    question: "E se eu não gostar do resultado?",
    answer: "O teste e a visualização do Score são 100% gratuitos e não exigem cartão. Você sai sem pagar nada se decidir não baixar o currículo gerado.",
  },
  {
    question: "Preciso criar uma conta ou fazer cadastro?",
    answer: "Não. A Applin não exige criação de conta. Você informa seu e-mail para receber os resultados, e é só isso. Sem senha ou área de membros.",
  },
  {
    question: "A Applin inventa experiências no meu currículo?",
    answer: "Não. A Applin usa apenas as informações que você fornece para organizar e destacar o que é relevante para a vaga. Nada é inventado.",
  },
  {
    question: "Meus dados ficam seguros?",
    answer: "Sim. Suas informações são usadas exclusivamente para a geração do currículo e ficam vinculadas apenas ao e-mail informado, sem bancos de dados abertos ou vendas de dados.",
  },
];

// FAQ por variante (complementares ao FAQ principal)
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
  'primeiro-emprego': [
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
}

export const featuredTestimonial: TestimonialItem = {
  id: "genildo-burgos",
  name: "Genildo Burgos",
  role: "",
  context: "Criador do Applin",
  initials: "GB",
  text: "Eu criei o Applin porque estava cansado de reescrever meu próprio currículo pra cada vaga diferente. Hoje uso a mesma ferramenta que construí em toda candidatura minha.",
  imageSrc: "/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png",
  imageAlt: "Foto de Genildo Burgos",
};

export const testimonials: TestimonialItem[] = [
  {
    id: "dimas-casemiro",
    name: "Dimas Casemiro",
    role: "",
    context: "Desenvolvedor Backend",
    initials: "DC",
    text: "Usei a Applin para adaptar meu currículo. **O texto ficou mais alinhado com as responsabilidades da vaga** e eu apliquei com mais segurança.",
    imageSrc: "/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg",
    imageAlt: "Foto de Dimas Casemiro",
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
  },
  {
    id: "vitor-silvestre",
    name: "Vitor Silvestre",
    role: "",
    context: "Estagiário de Engenharia de Dados",
    initials: "VS",
    text: "Adaptei para uma vaga de dados júnior e percebi que ignorava termos importantes da descrição. **A Applin mostrou o que priorizar** no resumo e nas experiências.",
    imageSrc: "/testimonials/prova-applin/vitor-silvestre-estagiagio-engenharia-de-dados.jpeg",
    imageAlt: "Foto de Vitor Silvestre",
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
  },
  {
    id: "patricia-paz",
    name: "Patricia Paz",
    role: "",
    context: "Professora de Educação Física",
    initials: "PP",
    text: "Consegui organizar minhas aulas, projetos e qualificações em uma estrutura extremamente clara e profissional. Foi fundamental na minha candidatura.",
    imageSrc: "/testimonials/prova-applin/Patricia-Paz-Professora-Educação-Fisica.jpg",
    imageAlt: "Foto de Patricia Paz",
  },
  {
    id: "camila-rocha",
    name: "Camila Rocha",
    role: "",
    context: "Assistente Administrativo",
    initials: "CR",
    text: "Quem usa a Gupy sabe a frustração de enviar currículos e só receber reprovação automática. O jogo mudou quando usei o Applin para **ajustar as palavras-chave que o sistema procurava**. Meu currículo passou da triagem e me ligaram pra entrevista!",
    imageSrc: "/testimonials/camila-r.webp",
    imageAlt: "Foto de Camila Rocha",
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
  },
  {
    id: "andre-f",
    name: "André F.",
    role: "",
    context: "Engenheiro de Processos",
    initials: "AF",
    text: "O relatório de compatibilidade apontou pontos fracos que eu nem imaginava no meu currículo. Corrigi a formatação e as palavras-chave e recebi retorno em 3 dias.",
    imageSrc: "/testimonials/andre-f.webp",
    imageAlt: "Foto de André F.",
  },
  {
    id: "lucas-m",
    name: "Lucas M.",
    role: "",
    context: "Analista de Suporte TI",
    initials: "LM",
    text: "A formatação ATS Safe em coluna única garantiu que meu currículo fosse lido sem erros nos portais de vaga. Excelente resultado.",
    imageSrc: "/testimonials/lucas-m.webp",
    imageAlt: "Foto de Lucas M.",
  },
  {
    id: "juliana-a",
    name: "Juliana A.",
    role: "",
    context: "Coordenadora de Recursos Humanos",
    initials: "JA",
    text: "Como profissional de RH, sei como os sistemas de triagem filtram candidatos. O Applin gera uma estrutura impecável que passa com facilidade no filtro inicial.",
    imageSrc: "/testimonials/juliana-a.webp",
    imageAlt: "Foto de Juliana A.",
  },
  {
    id: "caroline-n",
    name: "Caroline N.",
    role: "",
    context: "Especialista em Marketing Digital",
    initials: "CN",
    text: "A adaptação rápida para cada vaga me economizou horas de trabalho. Recomendo para quem quer candidaturas mais estratégicas.",
    imageSrc: "/testimonials/caroline-n.webp",
    imageAlt: "Foto de Caroline N.",
  },
];

// Main Landing Copy Repositioning Configs

export const mainLandingHeroConfig = {
  title: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  headline: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  subtitle: "Descubra o que falta para passar na triagem automática e receba uma versão otimizada com as palavras-chave que o robô do RH procura.",
  ctaLabel: "Testar grátis agora →",
  // ctaHelper: `Análise e preview gratuitos em ~2 min. Download PDF + DOCX opcional por ${MICRO_SAAS_PRICE_LABEL} — pagamento único.`,
  subCta: "Veja sua Nota de Compatibilidade em menos de 2 min. Sem cartão de crédito para testar.",
  secondaryLink: {
    label: "Ver exemplo",
    href: "#antes-depois",
  },
};

export const mainLandingComoFuncionaSteps: ComoFuncionaStep[] = [
  {
    number: "01",
    title: "Envie seu currículo",
    description: "Arraste o PDF ou Word — mesmo desatualizado.",
  },
  {
    number: "02",
    title: "Cole a vaga desejada",
    description: "A IA do Google Gemini extrai as palavras-chave em segundos.",
  },
  {
    number: "03",
    title: "Veja sua Nota ATS",
    description: "Análise imediata via Gemini™ AI da compatibilidade do perfil com a vaga.",
  },
  {
    number: "04",
    title: "Receba o currículo adaptado",
    description: "PDF e DOCX organizados e otimizados para o envio.",
  },
];

export const authorityBlockConfig: AuthorityBlockConfig = {
  heading: "Compatível com as plataformas onde você aplica",
  platforms: ["LinkedIn", "Gupy", "InfoJobs", "Catho", "Indeed", "Vagas.com", "Remotar"],
  supportingText: "Formatação e palavras-chave otimizadas para passar nos filtros automáticos das maiores plataformas de vagas do Brasil.",
  disclaimer: "A Applin não possui integração oficial com essas plataformas. Otimizamos formato e conteúdo para maximizar compatibilidade com sistemas ATS.",
};

export const guaranteesBlockConfig: GuaranteesBlockConfig = {
  items: [
    { icon: "RefreshCw", text: "Reembolso integral em 7 dias — sem perguntas." },
    { icon: "Shield", text: "Seus dados protegidos pela LGPD." },
    { icon: "CreditCard", text: `Pagamento único de ${MICRO_SAAS_PRICE_LABEL} — sem assinatura ou renovação.` },
  ],
  support: {
    imageSrc: "/images/support_assistant.jpg",
    text: "Dúvidas? Fale com a Carol no WhatsApp. Atendimento em minutos.",
    whatsAppUrl: SUPPORT_WHATSAPP_URL,
  },
};

export const socialCounterConfig = {
  count: 167,
  fallbackCount: 120,
  format: (count: number) => `+${count.toLocaleString("pt-BR")} currículos analisados`,
};
