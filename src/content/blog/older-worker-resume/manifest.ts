import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "older-worker-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-profissionais-acima-de-50-anos",
      primaryTopicId: "curriculo-profissional",
      status: "published",
      title: "Currículo para Profissionais Acima de 50 Anos (Guia 2026)",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/older-worker-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/older-worker-resume/cover-square.webp",
        coverAlt: "Currículo para profissionais acima de 50 anos",
      },
      description:
        "Veja como atualizar o currículo para profissionais 50+. Dicas de como valorizar sua experiência e mostrar atualização para o mercado atual.",
      excerpt:
        "Um guia prático para profissionais 50+ organizarem experiência, atualização e trajetória sem apagar a carreira nem transformar idade em problema.",
      category: "Profissionais 50+",
      cluster: "profissionais-50-plus",
      searchIntent: "informational",
      primaryQuestion:
        "Como fazer um currículo para profissionais acima de 50 anos?",
      editorial: {
        source: "internal",
        priority: "A",
        primaryKeyword: "currículo para profissionais acima de 50 anos",
        secondaryKeywords: [
          "currículo depois dos 50",
          "currículo profissional experiente",
          "recolocação profissional 50+",
          "como atualizar currículo antigo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: [
        "simple-professional-resume",
        "long-experience-resume",
        "return-to-work-resume",
        "career-gap-resume",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Em um currículo para profissionais acima de 50 anos, destaque suas competências atuais e experiências mais recentes (últimos 10-15 anos). Priorize o que é relevante para a vaga atual. Não é necessário omitir a idade, mas foque em mostrar atualização constante através de cursos recentes e domínio de novas ferramentas. A sua maturidade e estabilidade são grandes diferenciais.",
      tags: [
        "currículo para profissionais acima de 50 anos",
        "recolocação 50+",
        "currículo profissional",
        "experiência profissional",
      ],
      keyTakeaways: [
        "Priorize o que prova aderência à vaga atual, não tudo o que aconteceu na carreira.",
        "Mostre atualização com cursos, ferramentas, sistemas e rotinas recentes que sejam verdadeiros.",
        "Experiência antiga pode aparecer resumida quando ajuda a explicar trajetória, progressão ou especialidade.",
      ],
      faq: [
        {
          question: "Preciso esconder minha idade no currículo?",
          answer:
            "Não. O currículo não precisa destacar idade, data de nascimento ou documentos pessoais, mas também não deve alterar datas ou omitir fatos de forma enganosa. Foque nas experiências e competências relevantes para a vaga.",
        },
        {
          question: "Currículo depois dos 50 deve ter uma ou duas páginas?",
          answer:
            "Uma página pode funcionar quando a trajetória é concentrada. Duas páginas são aceitáveis para profissionais experientes, desde que cada informação ajude a vaga e o texto continue fácil de ler.",
        },
        {
          question: "Devo colocar experiências muito antigas?",
          answer:
            "Coloque detalhes das experiências recentes e relevantes. Experiências antigas podem ficar resumidas em uma seção curta quando ajudam a mostrar carreira, especialidade ou progressão.",
        },
        {
          question: "Como mostrar que estou atualizado?",
          answer:
            "Inclua cursos recentes, sistemas, ferramentas, processos, tecnologias, normas ou rotinas atuais que você realmente usa ou estudou. Evite frases genéricas como atualizado com o mercado sem evidência.",
        },
      ],
      sources: [
        {
          title: "Como voltar ao mercado de trabalho após os 50 anos?",
          publisher: "Você RH",
          url: "https://vocerh.abril.com.br/carreira/como-voltar-ao-mercado-de-trabalho-apos-os-50-anos/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Resume for Older Workers: Examples & Tips",
          publisher: "MyPerfectResume",
          url: "https://www.myperfectresume.com/career-center/resumes/basics/resume-for-older-workers",
          accessedAt: "2026-07-24",
        },
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "IBGE mostra que um a cada quatro idosos trabalhava em 2024",
          publisher: "Agência IBGE Notícias",
          url: "https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/45343-ibge-mostra-que-um-a-cada-quatro-idosos-trabalhava-em-2024",
          accessedAt: "2026-07-24",
        },
      ],
    },


  },
});
