import type { LucideIcon } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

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
    "Seu currículo pode estar travando entrevistas.",
  description:
    "Se ele não fala a linguagem da vaga, palavras-chave e resultados relevantes ficam invisíveis para o recrutador — e para o sistema ATS.",
  closingPhrase:
    "Ele foi escrito para esta vaga ou só reaproveitado?",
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
    "Candidaturas preparadas para vagas em empresas como:",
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
