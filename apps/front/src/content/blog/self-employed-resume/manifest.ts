import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../enDraft";

export const articleManifest = defineBlogArticle({
  articleId: "self-employed-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-colocar-trabalho-autonomo-no-curriculo",
      status: "published",
      title: "Como colocar trabalho autônomo no currículo: exemplos práticos",
      media: {
        coverHorizontal: "/images/blog/articles/self-employed-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/self-employed-resume/cover-square.webp",
        coverAlt: "Como colocar trabalho autônomo no currículo: exemplos práticos",
      },
      description:
        "Aprenda como colocar trabalho autônomo no currículo com exemplos práticos de descrição, período, ferramentas e modelos prontos para copiar.",
      excerpt:
        "Um guia para transformar atuação por conta própria em experiência profissional clara, sem fingir vínculo CLT ou inventar dados.",
      category: "Experiência profissional",
      cluster: "experiencia-informal-autonomo",
      searchIntent: "informational",
      primaryQuestion: "Como colocar trabalho autônomo no currículo de forma profissional?",
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f-9d56-81df-b08d-d5b1a4b71fe6",
        priority: "A",
        primaryKeyword: "como colocar trabalho autônomo no currículo",
        secondaryKeywords: [
          "trabalhei por conta própria currículo",
          "autônomo experiência profissional",
          "MEI no currículo",
          "prestador de serviço currículo",
          "trabalho autônomo ATS",
          "objetivo profissional autônomo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-07-24",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      persona: "autonomo",
      relatedArticleIds: [
        "informal-work-resume",
        "career-gap-resume",
        "simple-professional-resume",
        "return-to-work-resume",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "12 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para colocar trabalho autônomo no currículo, registre a atuação como uma experiência própria: título profissional, período, cidade ou região, serviços prestados, tipos de clientes, ferramentas usadas e resultados comprováveis. Deixe claro que foi trabalho independente, sem apresentar como vínculo empregatício nem exigir CNPJ quando ele não existiu.",
      tags: ["trabalho autônomo", "MEI no currículo", "prestador de serviço", "currículo profissional"],
      keyTakeaways: [
        "Trabalho autônomo pode entrar em Experiência Profissional quando foi real, recorrente ou relevante para a vaga.",
        "MEI é uma forma de formalização, mas nem todo autônomo é MEI e CNPJ não é requisito para descrever experiência.",
        "Resultados, volume e clientes só devem aparecer quando forem verdadeiros e possíveis de explicar.",
        "Quando a plataforma exigir o campo empresa, use uma identificação clara, como “Profissional autônomo” ou “Prestador independente”.",
        "Traduza atividades autônomas para palavras-chave da vaga: atendimento ao cliente, manutenção preventiva, controle de entregas.",
      ],
      faq: [
        {
          question: "Posso colocar trabalho autônomo em experiência profissional?",
          answer:
            "Sim, quando a atividade foi real e relevante para a vaga. Use um título claro, informe período, serviços prestados e contexto de clientes sem fingir vínculo formal.",
        },
        {
          question: "Preciso ser MEI para colocar trabalho autônomo no currículo?",
          answer:
            "Não. MEI é uma forma de formalização para pequeno empresário individual, mas a experiência pode ser válida mesmo sem CNPJ, desde que descrita com verdade.",
        },
        {
          question: "Posso citar clientes no currículo?",
          answer:
            "Prefira tipos de clientes, como residências, pequenos comércios ou oficinas. Só cite nomes quando houver autorização e quando isso realmente ajudar a vaga.",
        },
        {
          question: "Como provar trabalho autônomo em entrevista?",
          answer:
            "Use referências autorizadas, portfólio, fotos de serviço quando cabível, notas, contratos, mensagens profissionais ou explicação técnica consistente do trabalho realizado.",
        },
        {
          question: "O ATS aceita experiência autônoma?",
          answer:
            "Sim. Quando a plataforma exigir o campo empresa, use uma identificação clara, como “Profissional autônomo” ou “Prestador independente”. Isso ajuda o recrutador e alguns sistemas a interpretar a experiência corretamente.",
        },
        {
          question: "Como escrever o objetivo profissional ao sair do autônomo para CLT?",
          answer:
            "Foque na contribuição que pode dar à empresa, citando a área de atuação e o diferencial prático que a experiência autônoma trouxe. Não se desculpe pela transição.",
        },
      ],
      sources: [
        {
          title: "O que é MEI - Microempreendedor Individual? Quem pode ser MEI?",
          publisher: "Gov.br - Empresas & Negócios",
          url: "https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/perguntas-frequentes/o-que-e-o-microempreendedor-individual-mei/o-que-e-mei",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como colocar no currículo que trabalhei por conta própria",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/colocar-curriculo-trabalho-conta-propria",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como colocar experiência profissional no currículo",
          publisher: "LiveCareer Brasil",
          url: "https://www.livecareer.com.br/curriculo/experiencia-profissional",
          accessedAt: "2026-07-24",
        },
        {
          title: "Como funciona a triagem de currículos na Gupy",
          publisher: "Gupy - Central de Ajuda",
          url: "https://support.gupy.io/s/article/como-funciona-a-triagem-de-curriculos",
          accessedAt: "2026-08-04",
        },
      ],
    },
    "en-US": createEnDraftTranslation({ contentLoader: () => import("./en").then((module) => module.default), slug: "how-to-list-self-employment-on-resume", title: "How to List Self-Employment on a Resume", description: "List self-employment as clear, truthful professional experience with a title, dates, services, tools and client context.", excerpt: "A practical guide to presenting independent work without pretending it was payroll employment or inventing a company.", category: "Experience and self-employment", cluster: "experiencia-informal-autonomo", primaryQuestion: "How do you list self-employment on a resume?", relatedArticleIds: ["freelance-contract-work-resume", "career-gap-resume", "simple-professional-resume"], primaryKeyword: "how to list self-employment on resume", secondaryKeywords: ["self-employed resume", "independent work resume", "freelance experience resume"], priority: "A", parentPillarId: "simple-professional-resume", targetMarket: "US", notionPageId: "3a76ad1f9d5681739638d3ae746411e2", heroAnswer: "List self-employment as professional experience when the work was real and relevant. Use a clear title, accurate dates, services, tools and client context, and label independent work honestly instead of inventing a company or employment relationship.", tags: ["self-employed resume", "independent work", "freelance experience"], keyTakeaways: ["Self-employment can be professional experience.", "Describe services and evidence, not only legal status.", "Keep clients, dates and results accurate."], faq: [{ question: "Do I need to be incorporated to list self-employment?", answer: "No. Describe real independent work accurately. A company registration is not a requirement for explaining work you actually performed." }, { question: "Should I name my clients?", answer: "Use client types unless you have permission and the name adds useful context. Protect confidential information." }, { question: "Can self-employment explain an employment gap?", answer: "Yes, when it was genuine and relevant. Label it as independent work and provide accurate dates and tasks." }], sources: [{ title: "How to List Freelance Work on a Resume", publisher: "Indeed", url: "https://www.indeed.com/career-advice/resumes-cover-letters/freelance-work-on-resume", accessedAt: "2026-08-11" }, { title: "Create a Strong Resume", publisher: "Harvard FAS", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/", accessedAt: "2026-08-11" }] }),
  },
});
