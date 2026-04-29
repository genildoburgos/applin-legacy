export interface FAQItem {
  question: string;
  answer: string;
}

export const faqQuestions: FAQItem[] = [
  {
    question: "O que eu preciso enviar para gerar meu currículo?",
    answer:
      "Você precisa enviar um currículo em PDF, DOCX ou texto e colar a descrição da vaga que deseja disputar.",
  },
  {
    question: "A IA inventa informações?",
    answer:
      "Não. A proposta é reorganizar, reescrever e destacar informações reais fornecidas por você.",
  },
  {
    question: "Posso usar o mesmo currículo para várias vagas?",
    answer:
      "Pode, mas o ideal é adaptar uma versão para cada vaga importante. Essa é justamente a proposta do Applin.",
  },
  {
    question: "Posso adaptar o currículo para vagas diferentes?",
    answer:
      "Sim. A lógica do produto é adaptar o currículo para oportunidades específicas.",
  },
  {
    question: "Quais idiomas são suportados?",
    answer: "Português, inglês e espanhol.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer:
      "Sim. O sistema exibe um preview fiel e permite revisar o conteúdo antes da exportação.",
  },
  {
    question: "O preview é igual ao PDF final?",
    answer:
      "A experiência foi desenhada para manter alta fidelidade entre o preview HTML e o PDF exportado, usando o mesmo pipeline visual.",
  },
  {
    question: "Como recebo o arquivo final?",
    answer:
      "O PDF é gerado no backend e liberado por link privado de download.",
  },
  {
    question: "Preciso pagar antes de ver o resultado?",
    answer:
      "Não para avaliar a adaptação. Você pode gerar e revisar antes de decidir exportar conforme os créditos disponíveis.",
  },
  {
    question: "Todos os modelos estão disponíveis?",
    answer:
      "Sim. Todos os modelos ficam disponíveis para seleção e exportação, desde que você tenha créditos.",
  },
  {
    question: "Os créditos expiram?",
    answer:
      "Sim. O credito gratuito de boas-vindas expira em 7 dias. Creditos comprados possuem validade de 30 dias.",
  },
  {
    question: "Posso comprar créditos avulsos?",
    answer:
      "Sim. Os creditos comprados ficam vinculados a sua conta e podem ser usados por 30 dias para exportacoes conforme as regras do produto.",
  },
  {
    question: "Como funciona o pagamento?",
    answer:
      "Os pagamentos são processados pelo Mercado Pago. Após escolher um pacote de créditos, você será direcionado para concluir a compra com segurança.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "As formas de pagamento disponíveis podem variar conforme as opções liberadas pelo Mercado Pago no momento da compra, como cartão, Pix ou outros métodos suportados pela plataforma.",
  },
  {
    question: "O pagamento é seguro?",
    answer:
      "Sim. O pagamento é realizado em ambiente seguro do Mercado Pago, que processa os dados da transação. O Applin apenas recebe a confirmação necessária para liberar os créditos.",
  },
  {
    question: "Quando meus créditos são liberados após o pagamento?",
    answer:
      "Após a confirmação do pagamento pelo Mercado Pago, os créditos são vinculados à sua conta automaticamente.",
  },
  {
    question: "Recebo confirmação da compra?",
    answer:
      "Sim. Após a confirmação do pagamento, o Mercado Pago pode enviar um comprovante da transação, e o Applin atualiza sua conta com os créditos adquiridos.",
  },
  {
    question: "O que acontece se o pagamento não for aprovado?",
    answer:
      "Se o pagamento não for aprovado, os créditos não são liberados. Você pode tentar novamente usando outra forma de pagamento disponível no Mercado Pago.",
  },
  {
    question: "O Applin garante que vou ser chamado para entrevista?",
    answer:
      "Não. O Applin melhora apresentação, clareza e aderência do currículo à vaga, mas a decisão depende do processo seletivo, mercado e critérios da empresa.",
  },
];
