import { defineBlogArticle } from "../types";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "administrative-assistant-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-auxiliar-administrativo",
      status: "published",
      title: "Currículo para auxiliar administrativo: exemplos e habilidades",
      media: {
        coverHorizontal:
          "/images/blog/articles/administrative-assistant-resume/cover-horizontal.webp",
        coverSquare:
          "/images/blog/articles/administrative-assistant-resume/cover-square.webp",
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
        source: "notion",
        notionPageId: "3a76ad1f-9d56-8160-a998-db0bc6bee4d1",
        priority: "A",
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
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-auxiliar-administrativo",
      title: "Currículum de auxiliar administrativo",
      description:
        "Crea un currículum de auxiliar administrativo con documentos, agenda, atención, hojas de cálculo, registros y sistemas reales.",
      excerpt:
        "Una guía para transformar tareas administrativas generales en evidencia clara y adaptada a la oferta.",
      category: "Oficios y profesiones",
      cluster: "profissoes-oficios",
      primaryQuestion: "¿Cómo hacer un currículum de auxiliar administrativo?",
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics"],
      primaryKeyword: "currículum auxiliar administrativo",
      secondaryKeywords: [
        "CV administrativo ejemplo",
        "habilidades auxiliar administrativo",
        "perfil profesional administrativo",
        "experiencia administrativa CV",
      ],
      priority: "B",
      targetMarket: "ES",
      notionPageId: "3a76ad1f9d568193b432c5a5ff462269",
      heroAnswer:
        "Un currículum de auxiliar administrativo debe convertir tareas cotidianas en evidencia: documentos, hojas de cálculo, agenda, atención, registros, facturación y sistemas realmente utilizados. Adapta el orden y conserva el nivel verdadero de responsabilidad.",
      tags: [
        "currículum administrativo",
        "auxiliar administrativo",
        "habilidades administrativas",
      ],
      keyTakeaways: [
        "Define el tipo de puesto administrativo.",
        "Describe documentos y procesos concretos.",
        "Relaciona cada herramienta con una tarea real.",
      ],
      faq: [
        {
          question: "¿Qué habilidades incluir?",
          answer:
            "Incluye herramientas, documentos, agenda, atención y registros que realmente hayas utilizado y puedas explicar.",
        },
        {
          question: "¿Puedo usar ‘administrativo’ como título?",
          answer:
            "Usa el título más próximo a tu experiencia y a la oferta, sin convertir una función de apoyo en una jefatura.",
        },
      ],
      sources: [
        {
          title: "Currículum de auxiliar administrativo",
          publisher: "Zety España",
          url: "https://zety.es/blog/curriculum-auxiliar-administrativo",
          accessedAt: "2026-08-11",
        },
        {
          title: "Mi CV Ideal",
          publisher: "Mi CV Ideal España",
          url: "https://www.micvideal.es/",
          accessedAt: "2026-08-11",
        },
        {
          title: "Guías de CV",
          publisher: "LiveCareer España",
          url: "https://www.livecareer.es/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
