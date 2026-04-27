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
      "Não para avaliar a adaptação. Você pode gerar e revisar antes de decidir exportar conforme os créditos e plano disponíveis.",
  },
  {
    question: "Todos os modelos estão disponíveis em qualquer plano?",
    answer:
      "Não. FREE libera Minimalist; CLASSIC libera Minimalist, Harvard e Professional; ELITE libera todos os modelos.",
  },
  {
    question: "Os créditos expiram?",
    answer: "Não. Eles ficam vinculados à sua conta.",
  },
  {
    question: "Posso comprar créditos avulsos?",
    answer:
      "Sim, se essa opção estiver disponível na área de planos ou créditos. Os créditos comprados ficam vinculados à sua conta e podem ser usados para exportações conforme as regras do produto.",
  },
  {
    question: "Como funciona o pagamento?",
    answer:
      "Os pagamentos são processados pelo Mercado Pago. Após escolher um plano ou pacote de créditos, você será direcionado para concluir a compra com segurança.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "As formas de pagamento disponíveis podem variar conforme as opções liberadas pelo Mercado Pago no momento da compra, como cartão, Pix ou outros métodos suportados pela plataforma.",
  },
  {
    question: "O pagamento é seguro?",
    answer:
      "Sim. O pagamento é realizado em ambiente seguro do Mercado Pago, que processa os dados da transação. O Applin apenas recebe a confirmação necessária para liberar o plano ou os créditos.",
  },
  {
    question: "Quando meus créditos são liberados após o pagamento?",
    answer:
      "Após a confirmação do pagamento pelo Mercado Pago, os créditos ou benefícios do plano são vinculados à sua conta automaticamente.",
  },
  {
    question: "Recebo confirmação da compra?",
    answer:
      "Sim. Após a confirmação do pagamento, o Mercado Pago pode enviar um comprovante da transação, e o Applin atualiza sua conta com os créditos ou plano adquirido.",
  },
  {
    question: "O que acontece se o pagamento não for aprovado?",
    answer:
      "Se o pagamento não for aprovado, os créditos ou benefícios do plano não são liberados. Você pode tentar novamente usando outra forma de pagamento disponível no Mercado Pago.",
  },
  {
    question: "O Applin garante que vou ser chamado para entrevista?",
    answer:
      "Não. O Applin melhora apresentação, clareza e aderência do currículo à vaga, mas a decisão depende do processo seletivo, mercado e critérios da empresa.",
  },
];