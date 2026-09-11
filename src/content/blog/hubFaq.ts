import type { BlogHubId } from "./hubs";

export interface BlogHubFaqItem {
  question: string;
  answer: string;
}

export const BLOG_HUB_FAQ: Record<BlogHubId, readonly BlogHubFaqItem[]> = {
  curriculo: [
    { question: "O que não pode faltar em um bom currículo?", answer: "Um bom currículo deve apresentar objetivo profissional, experiências ou projetos relevantes, formação, competências e meios de contato atualizados. Organize essas informações em seções claras e adapte a ordem e os destaques para cada vaga." },
    { question: "Devo adaptar o currículo para cada vaga?", answer: "Sim. Compare os requisitos da vaga com sua experiência e destaque as competências, ferramentas e resultados mais relacionados à oportunidade. A adaptação deve ser fiel ao que você realmente sabe fazer, sem incluir palavras-chave apenas para tentar passar por filtros." },
    { question: "Qual é o tamanho ideal de um currículo?", answer: "Para a maioria das candidaturas, uma ou duas páginas são suficientes. Mais importante do que seguir um número rígido é manter apenas informações relevantes, usar frases objetivas e facilitar a leitura rápida pelo recrutador." },
  ],
  carreira: [
    { question: "Como definir um próximo passo profissional?", answer: "Observe seus objetivos, experiências, habilidades e as oportunidades disponíveis no mercado. Escolha uma ação concreta para as próximas semanas, como pesquisar vagas, conversar com alguém da área, atualizar o currículo ou iniciar uma formação básica." },
    { question: "É possível mudar de carreira sem começar do zero?", answer: "Em muitos casos, sim. Competências como atendimento, organização, análise, comunicação e liderança podem ser transferidas para novas funções. O currículo deve explicar essa conexão com exemplos e resultados, em vez de apenas listar cargos anteriores." },
    { question: "Como lidar com falta de experiência na área desejada?", answer: "Valorize projetos, cursos, trabalhos voluntários, atividades autônomas e experiências anteriores que demonstrem competências úteis para a nova área. Também pode ser estratégico buscar vagas de entrada ou funções de transição." },
  ],
  emprego: [
    { question: "Como se preparar antes de enviar uma candidatura?", answer: "Leia a descrição da vaga, pesquise a empresa, revise seu currículo e confirme se seus principais requisitos estão evidentes. Depois, envie os documentos pelo canal indicado e registre onde e quando realizou a candidatura." },
    { question: "Por que o currículo pode não ser selecionado?", answer: "Isso pode acontecer por falta de aderência aos requisitos, informações pouco claras, formato difícil de processar ou concorrência elevada. Revise o objetivo, as palavras-chave verdadeiras e os resultados apresentados, mas não altere sua experiência para parecer algo que não é." },
    { question: "O que fazer depois de enviar o currículo?", answer: "Acompanhe o canal usado na candidatura, prepare exemplos de experiências relacionadas à vaga e continue buscando outras oportunidades. Quando for apropriado, faça um contato breve e profissional, sem insistência excessiva." },
  ],
  profissoes: [
    { question: "Como descrever uma profissão prática no currículo?", answer: "Explique quais atividades você realizava, para quem prestava o serviço, quais ferramentas utilizava e quais resultados entregava. Uma descrição concreta ajuda o recrutador a entender sua experiência mesmo quando o cargo tinha outro nome." },
    { question: "Cursos rápidos ajudam na candidatura?", answer: "Podem ajudar quando estão relacionados à vaga e complementam uma experiência prática. Informe o nome do curso, a instituição e, quando relevante, as ferramentas ou conhecimentos desenvolvidos." },
    { question: "Como apresentar trabalhos temporários ou por diária?", answer: "Agrupe experiências semelhantes quando isso deixar a trajetória mais clara e descreva o período aproximado, as responsabilidades e as competências desenvolvidas. Não é necessário esconder que o trabalho foi temporário ou autônomo." },
  ],
  "mercado-de-trabalho": [
    { question: "Como voltar a procurar emprego depois de um período parado?", answer: "Atualize o currículo, revise suas competências e explique de forma objetiva atividades realizadas durante o período, como cursos, cuidados familiares, projetos ou trabalhos informais. Em seguida, retome a busca gradualmente com vagas compatíveis com seu momento atual." },
    { question: "Como valorizar experiência profissional extensa?", answer: "Priorize as experiências mais relevantes para a vaga e destaque resultados, conhecimentos atuais e capacidade de adaptação. Experiências antigas podem ser resumidas quando não contribuírem diretamente para o objetivo profissional." },
    { question: "Como transformar trabalho autônomo em experiência profissional?", answer: "Descreva o serviço prestado, o público atendido, o período de atuação, as responsabilidades e os resultados alcançados. Essa abordagem mostra competências profissionais sem depender de um vínculo empregatício formal." },
  ],
};
