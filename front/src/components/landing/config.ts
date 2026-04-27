export interface FAQItem {
  question: string;
  answer: string;
}

export const faqQuestions: FAQItem[] = [
  {
    question: "O que eu preciso enviar para gerar meu currículo?",
    answer: "Você precisa enviar um currículo em PDF, DOCX ou texto e colar a descrição da vaga que deseja disputar.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer: "Sim. O sistema exibe um preview fiel e permite revisar o conteúdo antes da exportação.",
  },
  {
    question: "A IA inventa informações?",
    answer: "Não. A proposta é reorganizar, reescrever e destacar informações reais fornecidas por você.",
  },
  {
    question: "Quais idiomas são suportados?",
    answer: "Português, inglês e espanhol.",
  },
  {
    question: "Como recebo o arquivo final?",
    answer: "O PDF é gerado no backend e liberado por link privado de download.",
  },
  {
    question: "Os créditos expiram?",
    answer: "Não. Eles ficam vinculados à sua conta.",
  },
  {
    question: "Todos os modelos estão disponíveis em qualquer plano?",
    answer: "Não. FREE libera Minimalist; CLASSIC libera Minimalist, Harvard e Professional; ELITE libera todos os modelos.",
  },
  {
    question: "O Applin garante que vou ser chamado para entrevista?",
    answer: "Não. O Applin melhora apresentação, clareza e aderência do currículo à vaga, mas a decisão depende do processo seletivo, mercado e critérios da empresa.",
  },
  {
    question: "Posso usar o mesmo currículo para várias vagas?",
    answer: "Pode, mas o ideal é adaptar uma versão para cada vaga importante. Essa é justamente a proposta do Applin.",
  },
  {
    question: "O preview é igual ao PDF final?",
    answer: "A experiência foi desenhada para manter alta fidelidade entre o preview HTML e o PDF exportado, usando o mesmo pipeline visual.",
  },
  {
    question: "Preciso pagar antes de ver o resultado?",
    answer: "Não para avaliar a adaptação. Você pode gerar e revisar antes de decidir exportar conforme os créditos e plano disponíveis.",
  },
  {
    question: "Posso adaptar o currículo para vagas diferentes?",
    answer: "Sim. A lógica do produto é adaptar o currículo para oportunidades específicas.",
  }
];
