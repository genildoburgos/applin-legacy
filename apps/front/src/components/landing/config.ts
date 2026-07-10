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
}

// DorSection Content (Seção 3)

export const dorContent = {
  headline:
    "Seu currículo pode estar travando entrevistas.",
  description:
    "Se ele não fala a linguagem da vaga, palavras-chave e resultados relevantes ficam invisíveis para o recrutador — e para o sistema ATS.",
  closingPhrase:
    "Ele foi escrito para esta vaga ou só reaproveitado?",
};

export interface DorVariantContent {
  headline: string;
  description: string;
  closingPhrase: string;
  pains: { title: string; description: string }[];
}

export const dorVariants: Record<string, DorVariantContent> = {
  default: {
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
  facebook: {
    headline: "Por que você não é chamado para entrevistas?",
    description: "Não é falta de experiência. É que seu currículo não está comunicando o que a empresa precisa ouvir.",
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
    headline: "O problema não é você. É a formatação.",
    description: "Seu CV pode ser excelente e ainda ser filtrado se o parser do ATS não conseguir extrair os campos corretamente.",
    closingPhrase: "Fix rápido: keyword alignment + formato clean.",
    pains: [
      {
        title: "ATS parsers são primitivos",
        description: "A maioria dos sistemas usa regex e heurísticas simples. Layouts complexos, colunas e ícones quebram a extração.",
      },
      {
        title: "Keywords ausentes = score zero",
        description: "Se a JD pede 'Python' e seu CV diz 'desenvolvimento em linguagem interpretada', o match não acontece.",
      },
      {
        title: "Você perde para candidatos piores",
        description: "Quem otimiza keywords e formato passa na frente — mesmo com menos experiência real que você.",
      },
    ],
  },
  gupy: {
    headline: "A Gupy não é aleatória. É algorítmica.",
    description: "O match que você vê no painel é calculado por NLP. Se seu currículo não usa os mesmos termos da vaga, o score cai — independente da sua experiência.",
    closingPhrase: "Não é sorte. É alignment de keywords.",
    pains: [
      {
        title: "Match baixo = invisibilidade no ranking",
        description: "A Gupy ordena candidatos por aderência. Com 40-50% de match, você está no final da fila do recrutador.",
      },
      {
        title: "Cada vaga tem um vocabulário diferente",
        description: "Mesmo empresas do mesmo setor descrevem requisitos de formas distintas. Copiar o mesmo CV não funciona.",
      },
      {
        title: "Formatação errada destrói seu score",
        description: "Tabelas, imagens e layouts do Canva confundem o parser da Gupy. Você perde pontos antes mesmo da análise de conteúdo.",
      },
    ],
  },
  junior: {
    headline: "A bolha Junior é real. Mas não é invencível.",
    description: "Empresas pedem 'experiência' até para vagas iniciais. O segredo é mostrar que você domina a stack — usando a linguagem exata que o tech recruiter procura.",
    closingPhrase: "A diferença entre ser chamado ou não está na forma como você apresenta o que já sabe.",
    pains: [
      {
        title: "Vagas Junior pedem Senior",
        description: "A descrição parece impossível, mas o recrutador sabe que nem tudo é obrigatório. O truque é mostrar alinhamento parcial bem formatado.",
      },
      {
        title: "Portfólio não substitui currículo",
        description: "O ATS não lê seu GitHub. Se as keywords da stack não estiverem no CV, você é filtrado antes de alguém ver seus projetos.",
      },
      {
        title: "Genérico não compete com específico",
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
    "Funciona mesmo com pouca experiência.",
  description:
    "Transforme cursos, projetos e estágios em frases claras e profissionais, sem inventar nada.",
  closingPhrase:
    "Você só apresenta melhor o que já fez.",
};

// MessageReinforcementSection Content (Seção 9)

export const reinforcementContent = {
  headline: "Checklist antes de enviar",
  description:
    "Confirme se seu currículo está alinhado à vaga e legível para o robô do RH (ATS). É grátis checar — você só paga para baixar.",
  ctaLabel: "Ver meu Score ATS grátis",
  ctaHref: "/canvas",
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
    "Usado por candidatos que aplicaram para vagas em:",
  companies: [
    "Google",
    "LinkedIn",
    "Nubank",
    "iFood",
    "Mercado Livre",
    "Itaú",
    "Ambev",
    "Accenture",
    "Microsoft",
    "Amazon",
    "Meta",
    "Spotify",
    "VTEX",
    "Stone",
    "PicPay",
    "XP Inc.",
  ],
};

// CtaFinalSection Content (Seção 11)

export const ctaFinalContent = {
  headline: "Teste grátis. Pague só se gostar.",
  description:
    "Cole a vaga, envie seu currículo e veja o resultado antes de qualquer pagamento. Sem cadastro, sem assinatura.",
  ctaLabel: "Testar grátis agora",
  supportingText:
    `Preview e análise gratuitos. Apenas ${MICRO_SAAS_PRICE_LABEL} para liberar PDF + DOCX no seu e-mail.`,
};

// FAQ Content (Seção 10)

export const faqQuestions: FAQItem[] = [
  {
    question: "Preciso criar uma conta ou fazer cadastro?",
    answer:
      "Não. A Applin não exige criação de conta. Você informa seu e-mail para receber os arquivos, e é só isso. Sem senha, sem perfil, sem área de membros.",
  },
  {
    question: "Como funciona a otimização grátis?",
    answer:
      "Você carrega seu currículo, informa a vaga desejada e vê toda a otimização da IA e o preview visual de forma 100% gratuita. Você só paga se gostar do resultado e quiser baixar os arquivos prontos.",
  },
  {
    question: "Tem assinatura mensal ou renovação automática?",
    answer:
      `Não. O modelo da Applin é de pagamento único por uso: você paga ${MICRO_SAAS_PRICE_LABEL} apenas quando quiser baixar o currículo pronto. Não há mensalidade, renovação automática ou qualquer cobrança recorrente.`,
  },
  {
    question: "Por que preciso de um currículo específico para cada vaga?",
    answer:
      "Porque cada vaga valoriza habilidades, palavras-chave e experiências diferentes. Um currículo adaptado deixa mais claro por que você combina com aquela oportunidade — e passa mais facilmente pelos sistemas ATS.",
  },
  {
    question: "A Applin inventa experiências no meu currículo?",
    answer:
      "Não. A Applin usa apenas as informações que você fornece para melhorar a escrita, organizar suas experiências e destacar o que é mais relevante para a vaga. Nada é inventado.",
  },
  {
    question: "O que é ATS?",
    answer:
      "ATS é um sistema usado por empresas para organizar, filtrar e analisar candidaturas. Um currículo bem estruturado e alinhado à vaga pode facilitar a leitura por esses sistemas e aumentar suas chances de avançar no processo.",
  },
  {
    question: "Posso usar mesmo sendo iniciante?",
    answer:
      "Sim. A Applin ajuda iniciantes, estagiários e profissionais com pouca experiência a organizar melhor projetos, cursos, habilidades e experiências simples de forma clara e profissional.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer:
      "Sim. Você pode ajustar e editar os textos livremente na tela e ver as atualizações em tempo real no preview antes de realizar o pagamento.",
  },
  {
    question: "Em que formato recebo os arquivos?",
    answer:
      `Ao desbloquear o download por ${MICRO_SAAS_PRICE_LABEL}, você recebe em seu e-mail: o currículo em PDF profissional de alta resolução (compatível com ATS) e uma versão totalmente editável em Word (DOCX).`,
  },
  {
    question: "Meus dados ficam seguros?",
    answer:
      "Sim. Suas informações são usadas exclusivamente para gerar seus currículos. Por não exigir criação de conta ou senha, seus dados ficam vinculados de forma segura apenas ao e-mail informado por você durante o processo.",
  },
  {
    question: "Por que não adaptar o currículo manualmente?",
    answer:
      "Você pode, mas leva tempo. A Applin identifica automaticamente as palavras-chave da vaga, reorganiza suas experiências e reescreve os textos em minutos — algo que manualmente levaria horas por candidatura.",
  },
  {
    question: "Funciona para vagas em inglês?",
    answer:
      "Sim. A Applin gera currículos em português e em inglês. Se a descrição da vaga estiver em inglês, o currículo será gerado no mesmo idioma.",
  },
  {
    question: "Como funciona o suporte?",
    answer:
      "Oferecemos suporte direto via WhatsApp para ajudar com qualquer dúvida, dificuldade de acesso ou problemas com os arquivos gerados.",
  },
  {
    question: "Posso pedir reembolso?",
    answer:
      `Sim. Oferecemos garantia incondicional de 7 dias. Se por qualquer motivo técnico ou de qualidade você não ficar satisfeito com os arquivos recebidos no e-mail, basta acionar nosso suporte via WhatsApp e faremos o estorno integral dos ${MICRO_SAAS_PRICE_LABEL} pagos.`,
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
      answer: "Sim. O formato de output da Applin é otimizado para parsers de ATS como Gupy e Kenoby: texto limpo, sem tabelas, sem imagens, sem colunas que quebram a extração. Além disso, a IA mapeia as keywords exatas da vaga.",
    },
    {
      question: "Meu match na Gupy vai subir?",
      answer: "O match da Gupy é calculado pela aderência entre seu currículo e a descrição da vaga. Ao alinhar keywords e reformular experiências para a linguagem da vaga, a tendência é de aumento significativo no score.",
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
};

export const testimonials: TestimonialItem[] = [
  {
    id: "camila-r",
    name: "Camila R.",
    role: "Estagiária de Marketing",
    context: "Adaptou currículo para vaga de estágio",
    initials: "CR",
    text: "Usei a Applin para adaptar meu currículo para uma vaga de estágio em marketing. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais segurança.",
    imageSrc: "/testimonials/camila-r.jpg",
    photoUrl: "/images/candidate_avatar_female.jpg",
    imageAlt: "Foto de Camila R.",
  },
  {
    id: "lucas-m",
    name: "Lucas M.",
    role: "Primeiro estágio em Administração",
    context: "Pouca experiência",
    initials: "LM",
    text: "Para meu primeiro estágio, eu não sabia o que destacar. A Applin organizou cursos, projetos e atividades acadêmicas em um currículo mais claro e profissional.",
    imageSrc: "/testimonials/lucas-m.jpg",
    imageAlt: "Foto de Lucas M.",
  },
  {
    id: "rafael-s",
    name: "Rafael S.",
    role: "Analista de Dados Júnior",
    context: "Palavras-chave da vaga",
    initials: "RS",
    text: "Adaptei para uma vaga de dados júnior e percebi que eu ignorava termos importantes da descrição. A Applin mostrou o que priorizar no resumo e nas experiências.",
    imageSrc: "/testimonials/rafael-s.jpg",
    imageAlt: "Foto de Rafael S.",
  },
  {
    id: "diego-c",
    name: "Diego C.",
    role: "Desenvolvedor Backend",
    context: "Chamado para 3 entrevistas em 1 semana",
    initials: "DC",
    text: "Estava há 2 meses aplicando sem retorno. Adaptei o currículo para 5 vagas com a Applin e na mesma semana fui chamado para 3 entrevistas técnicas. A diferença foi absurda.",
    imageSrc: "/testimonials/diego-c.jpg",
    imageAlt: "Foto de Diego C.",
  },
  {
    id: "amanda-p",
    name: "Amanda P.",
    role: "Analista de CS",
    context: "Passou na triagem da Gupy",
    initials: "AP",
    text: "Meu match na Gupy era sempre 40-50%. Depois de adaptar com a Applin, o match subiu para 82% e passei na triagem automática pela primeira vez. Consegui a entrevista no dia seguinte.",
    imageSrc: "/testimonials/amanda-p.jpg",
    imageAlt: "Foto de Amanda P.",
  },
  {
    id: "felipe-s",
    name: "Felipe S.",
    role: "Engenheiro de software",
    context: "Buscando vagas remotas",
    initials: "FS",
    text: "Em vagas remotas de engenharia, cada descrição pedia um foco diferente. Com a Applin, passei a ajustar o currículo por vaga sem reescrever tudo do zero.",
    imageSrc: "/testimonials/felipe-s.jpg",
    imageAlt: "Foto de Felipe S.",
  },
  {
    id: "caroline-n",
    name: "Caroline N.",
    role: "UX Researcher",
    context: "Reposicionamento profissional",
    initials: "CN",
    text: "Eu estava em reposicionamento e meu currículo ficava genérico. A Applin me ajudou a conectar minha trajetória com a vaga e a enviar versões mais direcionadas.",
    imageSrc: "/testimonials/caroline-n.jpg",
    imageAlt: "Foto de Caroline N.",
  },
  {
    id: "juliana-a",
    name: "Juliana A.",
    role: "Marketing digital",
    context: "Transição de área",
    initials: "JA",
    text: "Na transição de área, eu tinha dificuldade para escolher o que mostrar. A Applin destacou experiências transferíveis e deixou meu currículo mais coerente com a vaga.",
    imageSrc: "/testimonials/juliana-a.jpg",
    imageAlt: "Foto de Juliana A.",
  },
  {
    id: "bruno-l",
    name: "Bruno L.",
    role: "Coordenador Comercial",
    context: "Currículo desatualizado",
    initials: "BL",
    text: "Meu currículo estava desatualizado e muito descritivo. Depois da adaptação, ficou mais focado em resultados e no que era relevante para o cargo.",
    imageSrc: "/testimonials/bruno-l.jpg",
    imageAlt: "Foto de Bruno L.",
  },
  {
    id: "marina-v",
    name: "Marina V.",
    role: "People analytics",
    context: "Candidaturas semanais",
    initials: "MV",
    text: "Eu me candidatava para vagas de People Analytics toda semana. A Applin acelerou a adaptação sem perder clareza e me ajudou a manter um padrão profissional.",
    imageSrc: "/testimonials/marina-v.jpg",
    imageAlt: "Foto de Marina V.",
  },
  {
    id: "thiago-o",
    name: "Thiago O.",
    role: "Desenvolvedor front-end",
    context: "Buscando vaga remota sênior",
    initials: "TO",
    text: "Para vagas remotas sênior de front-end, eu precisava ajustar o foco técnico. A Applin reorganizou o que eu já tinha feito sem inventar experiência.",
    imageSrc: "/testimonials/thiago-o.jpg",
    imageAlt: "Foto de Thiago O.",
  },
  {
    id: "patricia-r",
    name: "Patricia R.",
    role: "Analista Financeira",
    context: "Retorno ao mercado",
    initials: "PR",
    text: "No retorno ao mercado, eu travava para começar o texto. Ter uma versão inicial adaptada me deu base para revisar com mais critério antes de enviar.",
    imageSrc: "/testimonials/patricia-r.jpg",
    imageAlt: "Foto de Patricia R.",
  },
  {
    id: "andre-f",
    name: "André F.",
    role: "Gerente de Operações",
    context: "Cargos de liderança",
    initials: "AF",
    text: "Em candidaturas para liderança, eu precisava destacar impacto e priorização. A Applin me ajudou a evidenciar resultados sem refazer todo o currículo.",
    imageSrc: "/testimonials/andre-f.jpg",
    imageAlt: "Foto de André F.",
  },
  {
    id: "marcos-t",
    name: "Marcos T.",
    role: "Product Manager",
    context: "4 propostas em 2 semanas",
    initials: "MT",
    text: "Comecei a adaptar o currículo para cada vaga de PM que eu aplicava. Em 2 semanas recebi 4 propostas de entrevista — antes eram 0 em um mês inteiro enviando o mesmo CV genérico.",
    imageSrc: "/testimonials/marcos-t.jpg",
    imageAlt: "Foto de Marcos T.",
  },
];

// Main Landing Copy Repositioning Configs

export const mainLandingHeroConfig = {
  title: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  headline: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  subtitle: "Descubra o que falta para passar na triagem automática — e receba uma versão otimizada com as palavras-chave que o robô do RH procura.",
  ctaLabel: "Analisar meu currículo gratuitamente",
  ctaHelper: `Análise e preview gratuitos em ~2 min. Download PDF + DOCX opcional por ${MICRO_SAAS_PRICE_LABEL} — pagamento único.`,
  subCta: "Veja sua Nota de Compatibilidade em ~2 min. Sem cartão de crédito para testar.",
  secondaryLink: {
    label: "Ver exemplo",
    href: "#demo-preview",
  },
};

export const mainLandingComoFuncionaSteps: ComoFuncionaStep[] = [
  {
    number: "01",
    title: "Envie seu currículo",
    description: "Faça upload do seu currículo atual em PDF ou Word — mesmo desatualizado.",
  },
  {
    number: "02",
    title: "Cole a vaga desejada",
    description: "A IA analisa a descrição da vaga e extrai as palavras-chave críticas para o ATS.",
  },
  {
    number: "03",
    title: "Identificação de gaps",
    description: "Comparamos seu currículo com os requisitos da vaga e mostramos o que está faltando.",
  },
  {
    number: "04",
    title: "Reescrita otimizada",
    description: "Suas experiências são reescritas com as palavras-chave certas, sem inventar nada.",
  },
  {
    number: "05",
    title: "Score ATS + Download",
    description: "Veja seu score de compatibilidade e baixe o PDF + DOCX prontos para enviar.",
  },
];

export const authorityBlockConfig: AuthorityBlockConfig = {
  heading: "Formato otimizado para os principais sistemas de triagem",
  platforms: ["Gupy", "Workday", "Greenhouse"],
  supportingText: "Layout e estrutura pensados para leitura automática nos sistemas usados por grandes empresas brasileiras.",
  disclaimer: "A Applin não possui integração oficial com essas plataformas. Otimizamos formatação e palavras-chave para maximizar compatibilidade ATS.",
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
  count: 1999,
  fallbackCount: 1999,
  format: (count: number) => `${count.toLocaleString("pt-BR")} currículos analisados`,
};

