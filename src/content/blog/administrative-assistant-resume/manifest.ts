import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "administrative-assistant-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-auxiliar-administrativo",
      primaryTopicId: "administracao",
      status: "published",
      title: "Currículo para auxiliar administrativo: exemplos e habilidades",
      media: {
        coverHorizontal:
          "https://cdn.applin.com.br/blog/articles/administrative-assistant-resume/cover-horizontal.webp",
        coverSquare:
          "https://cdn.applin.com.br/blog/articles/administrative-assistant-resume/cover-square.webp",
        coverAlt:
          "Currículo para auxiliar administrativo: exemplos e habilidades",
      },
      description:
        "Veja como fazer currículo para auxiliar administrativo com objetivo, resumo, experiência, documentos, planilhas, atendimento e sistemas.",
      excerpt:
        "Um guia para transformar rotinas administrativas comuns em experiências claras, específicas e verdadeiras no currículo.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion:
        "Como fazer um currículo para auxiliar administrativo com experiências e habilidades relevantes?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "currículo para auxiliar administrativo",
        secondaryKeywords: [
          "modelo currículo assistente administrativo",
          "habilidades auxiliar administrativo",
          "objetivo profissional administrativo",
          "experiência administrativa currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "administrativo",
      relatedArticleIds: [
        "simple-professional-resume",
        "ats-resume-basics",
        "ai-resume-writing",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "9 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo para auxiliar administrativo deve mostrar rotinas reais de escritório: documentos, planilhas, atendimento, agenda, cadastros, emissão e conferência de informações, suporte financeiro ou comercial e uso de sistemas. O segredo é trocar frases genéricas por tarefas específicas, sem inventar Excel avançado, ERP, idioma ou métrica.",
      tags: [
        "currículo para auxiliar administrativo",
        "administração",
        "experiência administrativa",
        "currículo profissional",
      ],
      keyTakeaways: [
        "Rotinas administrativas ficam mais fortes quando citam documento, sistema, público atendido, prazo ou setor apoiado.",
        "Auxiliar e assistente administrativo podem variar por empresa; trate a diferença com cuidado e leia a vaga.",
        "Não invente domínio de Excel, ERP, financeiro, idioma ou indicadores: use campos editáveis quando faltarem dados.",
      ],
      faq: [
        {
          question: "O que colocar no objetivo profissional administrativo?",
          answer:
            "Use um cargo direto e conectado à vaga, como Auxiliar Administrativo, Assistente Administrativo ou Apoio Administrativo. Evite frases vagas sobre crescimento sem dizer como você atua.",
        },
        {
          question: "Como descrever experiência administrativa no currículo?",
          answer:
            "Combine ação, rotina, ferramenta ou documento e contexto. Exemplo: Atualização de planilhas de controle de pedidos e conferência de dados para suporte ao setor comercial.",
        },
        {
          question: "Posso colocar Excel no currículo se sei apenas o básico?",
          answer:
            "Sim, desde que deixe claro o nível real. Escreva Excel básico ou planilhas de controle simples. Não informe Excel avançado, tabelas dinâmicas ou fórmulas se você não usa esses recursos.",
        },
        {
          question:
            "Auxiliar administrativo e assistente administrativo são iguais?",
          answer:
            "Não existe uma divisão absoluta em todas as empresas. Em geral, auxiliar pode ser mais operacional e assistente pode assumir tarefas com mais autonomia, mas a descrição da vaga é o que deve orientar o currículo.",
        },
      ],
      sources: [
        {
          title: "Modelo de currículo para auxiliar administrativo",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-auxiliar-administrativo",
          accessedAt: "2026-07-24",
        },
        {
          title: "O que faz um auxiliar administrativo",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/que-faz-auxiliar-administrativo",
          accessedAt: "2026-07-24",
        },
        {
          title:
            "Diferença entre assistente administrativo e auxiliar administrativo",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/encontrando-emprego/diferenca-assistente-administrativo-auxiliar-administrativo",
          accessedAt: "2026-07-24",
        },
        {
          title: "CBO 4110-10 - Assistente administrativo",
          publisher: "Classificação Brasileira de Ocupações / MTE",
          url: "https://www.ocupacoes.com.br/cbo-mte/411010-assistente-administrativo",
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
