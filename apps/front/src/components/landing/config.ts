import type { LucideIcon } from "lucide-react";

// Type Interfaces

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
  imageAlt?: string;
}

// DorSection Content (Seção 3)

export const dorContent = {
  headline:
    "Seu currículo pode estar te eliminando antes da entrevista.",
  description:
    "Mesmo com experiência, enviar o mesmo currículo para várias vagas pode esconder o que aquela oportunidade procura: palavras-chave, responsabilidades e resultados relevantes.",
  closingPhrase:
    "Antes de aplicar, pergunte: meu currículo foi escrito para esta vaga ou é só uma versão genérica?",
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
    "Mesmo com pouca experiência",
  description:
    "Você não precisa ter anos de carreira para ter um currículo bem escrito. A Applin ajuda a transformar cursos, projetos, estágios, trabalhos acadêmicos e experiências simples em frases mais claras e profissionais.",
  closingPhrase:
    "Não é sobre inventar experiência. É sobre apresentar melhor o que você já fez para a vaga certa.",
};

// MessageReinforcementSection Content (Seção 9)

export const reinforcementContent = {
  headline: "Checklist rápido antes de enviar sua candidatura",
  description:
    "Use estes pontos para validar se sua versão está realmente alinhada com a vaga e com a triagem automática (ATS).",
  ctaLabel: "Ver meu Score ATS grátis",
  ctaHref: "/cadastro",
};

export const reinforcementChecklist: ChecklistItem[] = [
  { text: "Meu currículo menciona palavras importantes da vaga?" },
  { text: "Minhas experiências estão alinhadas ao cargo?" },
  { text: "Meu texto está claro e profissional?" },
  { text: "Meu currículo foi escrito para esta vaga específica?" },
];

// SocialProofBar Content (Seção 2)

export const socialProofContent = {
  label:
    "Currículos criados para candidaturas em empresas como:",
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
  headline: "Envie sua próxima candidatura com mais confiança.",
  description:
    "Cole a vaga, adapte seu currículo com IA e receba um relatório objetivo para revisar antes de aplicar.",
  ctaLabel: "Ver meu Score ATS grátis",
  supportingText:
    "Primeiro currículo + análise completa grátis. Leva poucos minutos.",
};

// FAQ Content (Seção 10)

export const faqQuestions: FAQItem[] = [
  {
    question: "Por que preciso de um currículo específico para cada vaga?",
    answer:
      "Porque cada vaga valoriza habilidades, palavras-chave e experiências diferentes. Um currículo adaptado deixa mais claro por que você combina com aquela oportunidade.",
  },
  {
    question: "O primeiro currículo é grátis?",
    answer:
      "Sim. Durante a fase atual, você pode gerar um currículo grátis por conta. Créditos adicionais podem estar disponíveis para compra.",
  },
  {
    question: "A Applin inventa experiências no meu currículo?",
    answer:
      "Não. A Applin usa as informações que você fornece para melhorar a escrita, organizar suas experiências e destacar o que é mais relevante para a vaga.",
  },
  {
    question: "O que é ATS?",
    answer:
      "ATS é um sistema usado por empresas para organizar, filtrar e analisar candidaturas. Um currículo bem estruturado e alinhado à vaga pode facilitar a leitura por esses sistemas.",
  },
  {
    question: "Posso usar mesmo sendo iniciante?",
    answer:
      "Sim. A Applin ajuda iniciantes, estagiários e profissionais com pouca experiência a organizar melhor projetos, cursos, habilidades e experiências simples.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer:
      "Sim. O ideal é revisar a versão gerada, ajustar detalhes pessoais e garantir que tudo esteja correto antes de enviar.",
  },
  {
    question: "Em que formato recebo o currículo?",
    answer:
      "O currículo é exportado em PDF, pronto para enviar. O formato é profissional, com layout limpo e compatível com sistemas de triagem (ATS).",
  },
  {
    question: "Meus dados ficam seguros?",
    answer:
      "Sim. Suas informações são usadas exclusivamente para gerar seus currículos e ficam vinculadas à sua conta. Não compartilhamos dados com terceiros nem usamos seu conteúdo para treinar modelos.",
  },
  {
    question: "Por que não adaptar o currículo manualmente?",
    answer:
      "Você pode, mas leva tempo. A Applin identifica automaticamente as palavras-chave da vaga, reorganiza suas experiências e reescreve os textos em minutos, algo que manualmente levaria horas por candidatura.",
  },
  {
    question: "Funciona para vagas em inglês?",
    answer:
      "Sim. A Applin gera currículos em português e em inglês. Se a descrição da vaga estiver em inglês, o currículo será gerado no mesmo idioma.",
  },
  {
    question: "Como funciona o suporte?",
    answer:
      "Oferecemos suporte direto via WhatsApp para ajudar com qualquer dúvida, dificuldade de acesso ou dúvidas sobre os currículos gerados.",
  },
  {
    question: "Posso pedir reembolso?",
    answer:
      "Sim. Oferecemos garantia de 7 dias. Se o serviço não funcionar como esperado, você pode solicitar o reembolso total dos créditos não utilizados entrando em contato com nosso suporte.",
  },
];

export const testimonials: TestimonialItem[] = [
  {
    id: "camila-r",
    name: "Camila R.",
    role: "Estagiária de Marketing",
    context: "Adaptou currículo para vaga de estágio",
    initials: "CR",
    text: "Usei a Applin para adaptar meu currículo para uma vaga de estágio em marketing. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais segurança.",
    imageSrc: "/testimonials/camila-r.jpg",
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
];
