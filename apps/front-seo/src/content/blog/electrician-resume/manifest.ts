import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "electrician-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-eletricista",
      status: "published",
      title: "Currículo para eletricista: serviços, NR-10 e manutenção",
      media: {
        coverHorizontal:
          "/images/blog/articles/electrician-resume/cover-horizontal.webp",
        coverSquare:
          "/images/blog/articles/electrician-resume/cover-square.webp",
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
        source: "notion",
        notionPageId: "3a76ad1f-9d56-8149-8871-f667a0e9839f",
        priority: "A",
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
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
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
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "electrician-resume",
      title: "Electrician Resume Tailored to the Job Description",
      description:
        "Write an electrician resume that distinguishes installations, troubleshooting, maintenance, environments, tools, licences and safety training.",
      excerpt:
        "A practical guide for residential, commercial and industrial electricians adapting real experience to a target role.",
      category: "Professions and trades",
      cluster: "profissoes-oficios",
      primaryQuestion: "How do you tailor an electrician resume?",
      relatedArticleIds: ["blue-collar-resume", "simple-professional-resume"],
      primaryKeyword: "electrician resume",
      secondaryKeywords: [
        "electrician resume examples",
        "journeyman electrician resume",
        "industrial electrician resume",
        "electrician skills for resume",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "US",
      notionPageId: "3a76ad1f9d5681a694c4f2b3820143c9",
      heroAnswer:
        "An electrician resume should distinguish installations, troubleshooting, maintenance and the environments where you worked. Name genuine licences or safety training, tools and systems, then tailor the experience to the target role without turning a familiar term into an unsupported claim.",
      tags: ["electrician resume", "electrical maintenance", "skilled trades"],
      keyTakeaways: [
        "Separate residential, commercial and industrial evidence.",
        "List credentials precisely and honestly.",
        "Use technical terms inside real experience bullets.",
      ],
      faq: [
        {
          question: "What should an electrician resume highlight?",
          answer:
            "Highlight the work environment, installations, troubleshooting, maintenance, tools, safety practices and credentials that match the vacancy.",
        },
        {
          question: "Should I list NR-10 on a US resume?",
          answer:
            "Use the credential's accurate local name and explain it when useful. Do not imply it is a local licence or equivalent unless that has been confirmed.",
        },
        {
          question: "Can independent electrician work count?",
          answer:
            "Yes. Label it as self-employed or independent work and describe the real services, dates and environment.",
        },
      ],
      sources: [
        {
          title: "Electrician Resume",
          publisher: "Resume Genius",
          url: "https://resumegenius.com/resume-samples/electrician-resume",
          accessedAt: "2026-08-11",
        },
        {
          title: "Blue-Collar Resume Tips",
          publisher: "Indeed",
          url: "https://www.indeed.com/career-advice/resumes-cover-letters/blue-collar-resume-tips",
          accessedAt: "2026-08-11",
        },
        {
          title: "Blue-Collar Worker Resume",
          publisher: "Jobseeker",
          url: "https://www.jobseeker.com/en/resume/examples/blue-collar-worker",
          accessedAt: "2026-08-11",
        },
      ],
    }),
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-electricista",
      title:
        "Currículum de electricista: instalaciones, mantenimiento y seguridad",
      description:
        "Crea un currículum de electricista con instalaciones, mantenimiento, diagnóstico, herramientas y credenciales adaptadas al país y a la oferta.",
      excerpt:
        "Guía práctica para presentar experiencia eléctrica residencial, comercial o industrial sin inventar licencias.",
      category: "Oficios y profesiones",
      cluster: "profissoes-oficios",
      primaryQuestion: "¿Cómo hacer un currículum de electricista?",
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics"],
      primaryKeyword: "currículum electricista",
      secondaryKeywords: [
        "currículum electricista industrial",
        "habilidades electricista CV",
        "perfil profesional electricista",
        "ejemplo CV electricista",
      ],
      priority: "A",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d5681a7a402c9d4a90b2cbc",
      heroAnswer:
        "Un currículum de electricista debe mostrar instalaciones, diagnóstico, mantenimiento, herramientas y credenciales verdaderas. Adapta la terminología y las licencias al país de la oferta: una norma local no debe presentarse como autorización universal.",
      tags: ["currículum electricista", "mantenimiento eléctrico", "oficios"],
      keyTakeaways: [
        "Distingue el entorno de trabajo.",
        "Explica tareas técnicas con hechos.",
        "Verifica la equivalencia de licencias por país.",
      ],
      faq: [
        {
          question: "¿Qué debe destacar un electricista?",
          answer:
            "El entorno, las instalaciones, el mantenimiento, el diagnóstico, las herramientas y las credenciales relevantes para la oferta.",
        },
        {
          question: "¿Debo incluir todas mis licencias?",
          answer:
            "Incluye las verdaderas y pertinentes, con su estado. No afirmes equivalencias que el país de destino no haya reconocido.",
        },
        {
          question: "¿Puedo incluir trabajo independiente?",
          answer:
            "Sí, como actividad autónoma o independiente, con fechas, servicios y responsabilidades reales.",
        },
      ],
      sources: [
        {
          title: "Currículum de electricista",
          publisher: "CVapp México",
          url: "https://cvapp.mx/ejemplos-de-curriculum/electricista",
          accessedAt: "2026-08-11",
        },
        {
          title: "Electricista industrial",
          publisher: "Mi CV Ideal México",
          url: "https://www.micvideal.mx/curriculum-vitae-ejemplos/electricista-industrial",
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
