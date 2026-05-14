import type { LucideIcon } from "lucide-react";

// ─── Type Interfaces ───────────────────────────────────────────────────────────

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

// ─── DorSection Content (Seção 3) ──────────────────────────────────────────────

export const dorContent = {
  headline:
    "Um currículo genérico pode estar te eliminando antes da entrevista.",
  description:
    "Quando você envia o mesmo currículo para várias vagas, pode parecer menos alinhado do que realmente é. Mesmo tendo experiência, seu currículo pode não destacar as palavras-chave, responsabilidades e resultados que aquela vaga procura.",
  closingPhrase:
    "Antes de aplicar, pergunte: meu currículo foi escrito para esta vaga ou é só uma versão genérica?",
};

// ─── ProofOfValueSection Content (Seção 4) ─────────────────────────────────────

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
    value: "Palavras-chave da vaga",
    description: "identificadas automaticamente a partir da descrição.",
  },
  {
    value: "ATS + recrutadores",
    description: "versão mais clara, estruturada e alinhada para triagem.",
  },
];

// ─── AudienceSection Content (Seção 7) ─────────────────────────────────────────

export const audienceContent = {
  headline:
    "Mesmo com pouca experiência, seu currículo pode parecer mais forte.",
  description:
    "Você não precisa ter anos de carreira para ter um currículo bem escrito. A Applin ajuda a transformar cursos, projetos, estágios, trabalhos acadêmicos e experiências simples em frases mais claras e profissionais.",
  closingPhrase:
    "Não é sobre inventar experiência. É sobre apresentar melhor o que você já fez para a vaga certa.",
};

// ─── MessageReinforcementSection Content (Seção 9) ─────────────────────────────

export const reinforcementContent = {
  headline: "Antes de aplicar para a próxima vaga, adapte seu currículo.",
  description:
    "Antes de enviar o mesmo currículo de sempre, cole a descrição da vaga na Applin e gere uma versão específica para essa oportunidade.",
  ctaLabel: "Adaptar meu currículo antes de aplicar",
  ctaHref: "/cadastro",
};

export const reinforcementChecklist: ChecklistItem[] = [
  { text: "Meu currículo menciona palavras importantes da vaga?" },
  { text: "Minhas experiências estão alinhadas ao cargo?" },
  { text: "Meu texto está claro e profissional?" },
  { text: "Meu currículo foi escrito para esta vaga específica?" },
];

// ─── SocialProofBar Content (Seção 2) ──────────────────────────────────────────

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
  ],
};

// ─── CtaFinalSection Content (Seção 11) ────────────────────────────────────────

export const ctaFinalContent = {
  headline: "Não aplique no automático.",
  description:
    "Antes de enviar seu currículo, adapte-o para a vaga. A Applin ajuda você a destacar palavras-chave, organizar experiências e criar uma versão mais alinhada para ATS e recrutadores.",
  ctaLabel: "Adaptar meu currículo antes de aplicar",
  supportingText:
    "Primeiro currículo grátis. Leva poucos minutos e ajuda você a aplicar com mais confiança.",
};

// ─── FAQ Content (Seção 10) ────────────────────────────────────────────────────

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
      "Você pode, mas leva tempo. A Applin identifica automaticamente as palavras-chave da vaga, reorganiza suas experiências e reescreve os textos em minutos — algo que manualmente levaria horas por candidatura.",
  },
  {
    question: "Funciona para vagas em inglês?",
    answer:
      "Sim. A Applin gera currículos em português e em inglês. Se a descrição da vaga estiver em inglês, o currículo será gerado no mesmo idioma.",
  },
];
