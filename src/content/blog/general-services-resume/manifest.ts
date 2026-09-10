import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "general-services-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-servicos-gerais",
      primaryTopicId: "curriculo-para-servicos-gerais",
      status: "published",
      title: "Currículo para serviços gerais: exemplos prontos",
      media: {
        coverHorizontal: "/images/blog/articles/general-services-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/general-services-resume/cover-square.webp",
        coverAlt: "Currículo para serviços gerais: exemplos prontos",
      },
      description:
        "Aprenda a fazer currículo para serviços gerais com exemplos de objetivo, resumo, habilidades e experiência.",
      excerpt:
        "Um guia respeitoso e prático para profissionais de serviços gerais apresentarem ambientes, rotinas e cuidados reais no currículo.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para serviços gerais com experiência em limpeza, conservação e apoio operacional?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "currículo para serviços gerais",
        secondaryKeywords: [
          "currículo auxiliar de limpeza",
          "objetivo serviços gerais",
          "habilidades serviços gerais currículo",
          "experiência com limpeza currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics", "first-job-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-09-04",
      reviewedAt: "2026-09-04",
      readingTime: "11 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo para serviços gerais deve apresentar ambientes atendidos, rotinas de limpeza e conservação, organização de materiais, reposição de itens, descarte de resíduos, uso de equipamentos, apoio operacional, colaboração com equipes e cuidados de segurança realmente praticados. Evite frases vagas como “fazia limpeza”; descreva o trabalho com respeito e precisão.",
      tags: ["currículo para serviços gerais", "auxiliar de limpeza", "limpeza e conservação", "currículo profissional"],
      keyTakeaways: [
        "Serviços gerais pode incluir limpeza, conservação e apoio operacional, mas a vaga deve orientar o foco do currículo.",
        "Experiências fortes citam ambiente, rotina, material, equipamento, frequência e cuidado praticado.",
        "Não invente conhecimento sobre produtos químicos, máquinas, normas ou equipamentos que você não usou.",
      ],
      faq: [
        {
          question: "Serviços gerais e auxiliar de limpeza são a mesma coisa?",
          answer:
            "Nem sempre. Muitas vagas aproximam as funções, mas serviços gerais pode incluir apoio operacional além da limpeza. Leia a descrição da vaga e descreva as atividades que você realmente fazia.",
        },
        {
          question: "O que colocar no objetivo para serviços gerais?",
          answer:
            "Use um objetivo direto, como Auxiliar de Serviços Gerais, Auxiliar de Limpeza e Conservação ou Apoio Operacional, conforme a vaga e sua experiência.",
        },
        {
          question: "Como escrever experiência com limpeza no currículo?",
          answer:
            "Cite ambientes atendidos, rotinas, frequência, materiais, reposição, descarte de resíduos, equipamentos usados e colaboração com equipe, sem inventar técnica ou produto específico.",
        },
        {
          question: "Precisa colocar cursos no currículo de serviços gerais?",
          answer:
            "Inclua cursos apenas se você realmente fez e se ajudam a vaga, como limpeza profissional, segurança no trabalho ou operação de equipamento específico.",
        },
      ],
      sources: [
        {
          title: "Como fazer um currículo para auxiliar de limpeza",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-auxiliar-limpeza",
          accessedAt: "2026-07-24",
        },
        {
          title: "O que fazem profissionais de serviços gerais",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/fazem-profissionais-servicos-gerais",
          accessedAt: "2026-07-24",
        },
        {
          title: "Qual a diferença entre auxiliar de limpeza e serviços gerais?",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/diferenca-auxiliar-limpeza-servicos-gerais",
          accessedAt: "2026-07-24",
        },
        {
          title: "CBO 5143-20 - Faxineiro",
          publisher: "Ocupações.com.br",
          url: "https://www.ocupacoes.com.br/cbo-mte/514320-faxineiro",
          accessedAt: "2026-07-24",
        },
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Career Services",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
