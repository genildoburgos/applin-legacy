export interface FAQItem {
  question: string;
  answer: string;
}

export const faqQuestions: FAQItem[] = [
  {
    question: "O primeiro currículo é grátis?",
    answer:
      "Sim. Durante a fase beta, você pode gerar 1 currículo grátis por conta. O crédito grátis é válido por 7 dias.",
  },
  {
    question: "O que está incluso no currículo grátis?",
    answer:
      "A geração do currículo adaptado, revisão, edição e download em PDF.",
  },
  {
    question: "Como funcionam os créditos?",
    answer:
      "Cada crédito gera 1 currículo adaptado para uma vaga específica.",
  },
  {
    question: "O pagamento é assinatura?",
    answer:
      "Não. O Applin trabalha com pacotes de currículos, sem assinatura recorrente.",
  },
  {
    question: "Posso editar o currículo antes de baixar?",
    answer:
      "Sim. Você pode revisar e editar o currículo gerado antes de fazer o download em PDF.",
  },
  {
    question: "O Applin garante que vou conseguir entrevista?",
    answer:
      "Não. O Applin ajuda a adaptar seu currículo para cada vaga para aumentar suas chances, mas a decisão final depende da empresa.",
  },
  {
    question: "O Applin inventa experiências no meu currículo?",
    answer:
      "Não. Ele usa apenas as informações reais do seu currículo original e as reescreve de forma mais clara, objetiva e direcionada à vaga.",
  },
  {
    question: "O que é ATS?",
    answer:
      "ATS é um sistema usado por empresas para organizar e filtrar candidaturas. Ele analisa palavras-chave, experiências e a estrutura do currículo.",
  },
  {
    question: "Meus dados ficam seguros?",
    answer:
      "Sim. Seus dados são usados exclusivamente para gerar e armazenar os seus currículos, de acordo com nossa política de privacidade, e não são vendidos a terceiros.",
  },
];
