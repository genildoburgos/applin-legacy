import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "electrician-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-eletricista",
      primaryTopicId: "manutencao-eletrica",
      status: "published",
      title: "Currículo para eletricista: serviços, NR-10 e manutenção",
      media: {
        coverHorizontal:
          "https://cdn.applin.com.br/blog/articles/electrician-resume/cover-horizontal.webp",
        coverSquare:
          "https://cdn.applin.com.br/blog/articles/electrician-resume/cover-square.webp",
        coverAlt: "Currículo para eletricista: serviços, NR-10 e manutenção",
      },
      description:
        "Veja como fazer um currículo para eletricista com resumo, NR-10, experiências prediais, industriais, manutenção, trabalho autônomo e checklist.",
      excerpt:
        "Um guia prático para eletricistas prediais, industriais e de manutenção mostrarem serviços, cursos e experiências com clareza.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion:
        "Como fazer um currículo para eletricista com serviços, NR-10 e manutenção?",
      editorial: {
        source: "internal",        priority: "A",
        primaryKeyword: "currículo para eletricista",
        secondaryKeywords: [
          "modelo de currículo eletricista",
          "objetivo profissional eletricista",
          "habilidades eletricista currículo",
          "NR-10 no currículo",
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
        "ats-resume-basics",
        "ai-resume-writing",
      ],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      readingTime: "11 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo para eletricista deve mostrar o tipo de serviço realizado, ambiente de atuação, cursos verdadeiros como NR-10 e NR-35, ferramentas usadas e exemplos de instalação, diagnóstico ou manutenção. O foco é provar experiência real com segurança, clareza e palavras da vaga, sem inventar números ou certificações.",
      tags: [
        "currículo para eletricista",
        "NR-10",
        "manutenção elétrica",
        "currículo profissional",
      ],
      keyTakeaways: [
        "Diferencie experiência predial, industrial e manutenção, porque cada vaga procura evidências diferentes.",
        "Informe NR-10, NR-35 e cursos técnicos apenas quando forem verdadeiros e atuais.",
        "Descreva experiências com ação, ferramenta ou processo, ambiente e evidência que você consiga explicar.",
      ],
      faq: [
        {
          question: "Eletricista precisa colocar foto no currículo?",
          answer:
            "Normalmente não. Coloque foto apenas se a empresa pedir de forma explícita no anúncio. Para vagas de eletricista, experiência, cursos, segurança, ferramentas e disponibilidade costumam ser mais importantes.",
        },
        {
          question: "Como colocar NR-10 no currículo?",
          answer:
            "Inclua NR-10 na seção de cursos ou certificações com nome do curso, instituição e ano. Se a vaga exigir atuação específica, mencione a aplicação real da norma em experiências verdadeiras.",
        },
        {
          question:
            "Como colocar trabalho autônomo no currículo de eletricista?",
          answer:
            "Crie uma experiência chamada Eletricista autônomo, informe período, tipos de serviços, ambientes atendidos e ferramentas usadas. Evite números de clientes ou resultados que você não consiga comprovar.",
        },
        {
          question: "Currículo de eletricista deve ter uma ou duas páginas?",
          answer:
            "Uma página costuma bastar para trajetórias curtas. Duas páginas são aceitáveis quando há muitos anos de experiência, cursos relevantes e histórico técnico que ajude a vaga.",
        },
        {
          question: "É melhor enviar currículo de eletricista em PDF ou Word?",
          answer:
            "PDF com texto selecionável é uma boa escolha para envio por e-mail ou WhatsApp. Em plataformas que pedem edição ou importação, DOCX também pode ser útil. Evite currículo escaneado ou em imagem.",
        },
      ],
      sources: [
        {
          title: "NR-10 - Segurança em Instalações e Serviços em Eletricidade",
          publisher: "Ministério do Trabalho e Emprego",
          url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10.pdf",
          accessedAt: "2026-07-24",
        },
        {
          title: "NR-35 - Trabalho em Altura",
          publisher: "Ministério do Trabalho e Emprego",
          url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-35-atualizada-2025-1.pdf",
          accessedAt: "2026-07-24",
        },
        {
          title: "CNAE 4321-5/00 - Instalações elétricas",
          publisher: "IBGE Concla",
          url: "https://concla.ibge.gov.br/busca-online-cnae.html?subclasse=4321500&tipo=cnae&view=subclasse",
          accessedAt: "2026-07-24",
        },
        {
          title: "Exemplo de currículo para eletricista (com dicas)",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/exemplo-curriculo-eletricista",
          accessedAt: "2026-07-24",
        },
        {
          title: "Exemplo de currículo de eletricista em PDF e como fazer",
          publisher: "Zety Brasil",
          url: "https://zety.com/br/blog/curriculo-eletricista",
          accessedAt: "2026-07-24",
        },
        {
          title: "Currículo de eletricista em PDF e como fazer com objetivo",
          publisher: "LiveCareer Brasil",
          url: "https://www.livecareer.com.br/exemplos-de-curriculo/eletricista",
          accessedAt: "2026-07-24",
        },
      ],
    },


  },
});
