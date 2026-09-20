import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "driver-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-motorista",
      primaryTopicId: "transporte",
      status: "published",
      title: "Currículo para motorista: CNH, EAR e exemplos",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/driver-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/driver-resume/cover-square.webp",
        coverAlt: "Currículo para motorista: CNH, EAR e exemplos",
      },
      description:
        "Veja como fazer currículo para motorista com CNH, EAR, veículos, rotas, entregas e exemplos por perfil.",
      excerpt:
        "Um guia prático para motoristas urbanos, rodoviários e de entregas apresentarem experiência real sem inventar cursos ou requisitos.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para motorista com CNH, EAR, cursos e rotas?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "currículo para motorista",
        secondaryKeywords: [
          "objetivo currículo motorista",
          "CNH no currículo",
          "EAR currículo",
          "habilidades motorista profissional",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "motorista",
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-09-04",
      reviewedAt: "2026-09-04",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo para motorista deve mostrar categoria da CNH, EAR quando a atividade exigir e você realmente tiver, tipos de veículos conduzidos, rotas atendidas, entregas ou transporte realizado, atendimento ao cliente, histórico de segurança e cursos relevantes. A regra é simples: destaque requisitos da vaga sem inventar qualificações.",
      tags: ["currículo para motorista", "CNH", "EAR", "transporte", "currículo profissional"],
      keyTakeaways: [
        "CNH, EAR e cursos devem aparecer de forma objetiva, mas somente quando forem verdadeiros e relevantes para a vaga.",
        "Motorista urbano, rodoviário e de entregas precisam de exemplos diferentes, porque cada função prova experiência de um jeito.",
        "Experiências fortes combinam veículo, rota, tipo de transporte, documentos, atendimento e evidências verificáveis.",
      ],
      faq: [
        {
          question: "Como colocar CNH no currículo de motorista?",
          answer:
            "Informe a categoria da CNH em informações adicionais ou no resumo, se for essencial para a vaga. Exemplo: CNH categoria D, EAR registrada, disponibilidade para viagens. Não inclua categorias que você não possui.",
        },
        {
          question: "Todo motorista precisa colocar EAR no currículo?",
          answer:
            "Não. Coloque EAR quando você usa o veículo em atividade remunerada e possui essa observação na CNH. Se a vaga pedir EAR e você ainda não tem, não informe como se tivesse.",
        },
        {
          question: "MOPP é obrigatório para currículo de motorista?",
          answer:
            "Não para todas as vagas. O curso especializado é ligado a atividades específicas, como transporte de produtos perigosos. Só inclua MOPP quando você concluiu o curso e a vaga ou sua experiência tiver relação com esse transporte.",
        },
        {
          question: "Currículo de motorista deve citar rotas?",
          answer:
            "Sim, quando isso ajuda a provar experiência. Cite regiões, tipo de rota e contexto, como rota urbana, interestadual, entregas fracionadas ou transporte de passageiros, sem expor dados sigilosos de clientes.",
        },
      ],
      sources: [
        {
          title: "Incluir EAR (Exerce Atividade Remunerada) na CNH",
          publisher: "Poupatempo SP",
          url: "https://www.poupatempo.sp.gov.br/carta/8F78A714-834C-4B4F-971F-98BE9AB0A084",
          accessedAt: "2026-07-24",
        },
        {
          title: "Consultar Informações sobre Cursos Especializados",
          publisher: "Gov.br / Secretaria Nacional de Trânsito",
          url: "https://www.gov.br/pt-br/servicos/consultar-informacoes-sobre-cursos-especializados",
          accessedAt: "2026-07-24",
        },
        {
          title: "CBO 7825-10 - Motorista de caminhão",
          publisher: "Ocupações.com.br",
          url: "https://www.ocupacoes.com.br/cbo-mte/782510-motorista-de-caminhao-rotas-regionais-e-internacionais",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como fazer um currículo para motorista",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-motorista",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como colocar a CNH no currículo",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-colocar-cnh-curriculo",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
