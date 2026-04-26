export interface FAQItem {
  question: string;
  answer: string;
}

export const faqQuestions: FAQItem[] = [
  {
    question: "O que preciso enviar para gerar meu currículo?",
    answer: "Você precisa do seu currículo atual (em PDF, DOCX ou texto colado) e da descrição da vaga que deseja disputar. A IA usará essas duas informações para criar a versão adaptada.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer: "Sim. Após a IA gerar a sugestão, você tem acesso a um preview fiel onde pode revisar e editar qualquer trecho diretamente antes de usar seus créditos para exportar o PDF.",
  },
  {
    question: "A IA inventa informações?",
    answer: "Não. O Applin reorganiza e valoriza as informações que você já possui. Ele foca em destacar suas conquistas reais usando palavras-chave e estruturas que fazem sentido para a vaga, sem criar experiências falsas.",
  },
  {
    question: "Todos os modelos estão disponíveis em qualquer plano?",
    answer: "Não. O plano FREE libera o modelo Minimalist. O plano CLASSIC libera Minimalist, Harvard e Professional. O plano ELITE libera todos os modelos, incluindo Modern e LinkedIn.",
  },
  {
    question: "O Applin garante que vou ser chamado para entrevista?",
    answer: "Nenhuma ferramenta pode garantir entrevistas, pois isso depende de muitos fatores externos. O que garantimos é um currículo tecnicamente superior, mais estratégico e melhor posicionado para ser lido por recrutadores e sistemas ATS.",
  },
  {
    question: "O preview é igual ao PDF final?",
    answer: "Sim. O Applin utiliza o mesmo motor de renderização no preview e no arquivo final, garantindo que o que você vê na tela seja exatamente o que você receberá no download.",
  },
  {
    question: "Os créditos expiram?",
    answer: "Não. Seus créditos ficam vinculados à sua conta e não possuem data de expiração. Você pode usá-los no seu ritmo, conforme surgirem as oportunidades.",
  }
];
