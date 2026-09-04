import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";
import { createEsDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "older-worker-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-profissionais-acima-de-50-anos",
      status: "published",
      title: "Currículo para profissionais acima de 50 anos",
      media: {
        coverHorizontal:
          "/images/blog/articles/older-worker-resume/cover-horizontal.webp",
        coverSquare:
          "/images/blog/articles/older-worker-resume/cover-square.webp",
        coverAlt: "Currículo para profissionais acima de 50 anos",
      },
      description:
        "Veja como montar um currículo para profissionais acima de 50 anos com experiência recente, cursos, resumo, exemplos e cuidados contra excesso de informação.",
      excerpt:
        "Um guia prático para profissionais 50+ organizarem experiência, atualização e trajetória sem apagar a carreira nem transformar idade em problema.",
      category: "Profissionais 50+",
      cluster: "profissionais-50-plus",
      searchIntent: "informational",
      primaryQuestion:
        "Como fazer um currículo para profissionais acima de 50 anos?",
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f-9d56-81e3-af7c-ed9535121a7a",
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
        "Um currículo para profissionais acima de 50 anos deve destacar experiência recente, competências atuais, cursos verdadeiros e resultados explicáveis. O objetivo não é esconder idade nem apagar a carreira, mas organizar a trajetória para que a vaga entenda rapidamente o que você faz hoje e o que consegue entregar.",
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
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "resume-for-older-workers",
      title: "Resume for Older Workers: Focus on Relevant Experience",
      description:
        "Build a current, readable resume for an older worker without hiding a long career or inventing skills, dates or results.",
      excerpt:
        "A relevance-first guide to recent work, current skills and honest career history for professionals over 50.",
      category: "Professionals 50+",
      cluster: "profissionais-50-plus",
      primaryQuestion: "How do you write a resume for older workers?",
      relatedArticleIds: [
        "simple-professional-resume",
        "return-to-work-resume",
        "career-gap-resume",
      ],
      primaryKeyword: "resume for older workers",
      secondaryKeywords: [
        "resume for someone over 50",
        "older worker resume examples",
        "how far back should a resume go",
        "experienced professional resume",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d5681f1aeced448a420c872",
      heroAnswer:
        "A resume for an older worker should make current, relevant evidence easy to see without hiding a long career. Give recent work and current tools the most space, summarise older experience when it adds context and keep every date honest.",
      tags: [
        "older worker resume",
        "resume over 50",
        "experienced professional",
      ],
      keyTakeaways: [
        "Prioritise relevance and recency.",
        "Show current skills with real evidence.",
        "Summarise older work without erasing it.",
      ],
      faq: [
        {
          question: "How far back should an older worker resume go?",
          answer:
            "Keep the experience that proves the target role. Detail recent relevant work and summarise older positions when they add useful context.",
        },
        {
          question: "Should I include my age?",
          answer:
            "Usually no. Leave out age and unrelated personal details unless the local application explicitly requires them, but keep professional dates accurate.",
        },
        {
          question: "How do I show that my skills are current?",
          answer:
            "Name recent tools, courses, procedures and responsibilities that you genuinely use or studied.",
        },
      ],
      sources: [
        {
          title: "Resume for Older Workers",
          publisher: "MyPerfectResume",
          url: "https://www.myperfectresume.com/career-center/resumes/basics/resume-for-older-workers",
          accessedAt: "2026-08-11",
        },
        {
          title: "Resume for Older Workers",
          publisher: "Resume Genius",
          url: "https://resumegenius.com/blog/resume-help/resume-for-older-workers",
          accessedAt: "2026-08-11",
        },
        {
          title: "Create a Strong Resume",
          publisher: "Harvard FAS",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
    "es-ES": createEsDraftTranslation({
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "curriculum-mayores-de-50",
      title: "Currículum para mayores de 50 años",
      description:
        "Organiza un currículum para mayores de 50 años con experiencia relevante, actualización reciente y fechas honestas.",
      excerpt:
        "Una guía para resumir una trayectoria larga sin ocultarla ni convertir la edad en el centro del documento.",
      category: "Profesionales 50+",
      cluster: "profissionais-50-plus",
      primaryQuestion: "¿Cómo hacer un currículum para mayores de 50 años?",
      relatedArticleIds: [
        "simple-professional-resume",
        "return-to-work-resume",
        "career-gap-resume",
      ],
      primaryKeyword: "currículum para mayores de 50 años",
      secondaryKeywords: [
        "CV mayores de 50",
        "currículum profesional experimentado",
        "trabajo después de los 50",
        "cómo actualizar un CV antiguo",
      ],
      priority: "A",
      targetMarket: "LATAM",
      notionPageId: "3a76ad1f9d5681a3ba00cc9a0c4a84ce",
      heroAnswer:
        "Un currículum para mayores de 50 años debe priorizar la experiencia que sirve para el puesto actual, mostrar herramientas vigentes y resumir lo antiguo cuando aporte contexto.",
      tags: [
        "currículum mayores de 50",
        "experiencia profesional",
        "actualizar CV",
      ],
      keyTakeaways: [
        "Prioriza relevancia y actualidad.",
        "Demuestra actualización con hechos.",
        "Resume la experiencia antigua sin borrarla.",
      ],
      faq: [
        {
          question: "¿Debo poner mi edad?",
          answer:
            "Normalmente no. Deja fuera edad y datos personales innecesarios, pero conserva fechas profesionales correctas.",
        },
        {
          question: "¿Cómo muestro que estoy actualizado?",
          answer:
            "Menciona cursos, herramientas, procesos y responsabilidades actuales que realmente conozcas.",
        },
      ],
      sources: [
        {
          title: "CV para mayores de 50",
          publisher: "Teletrabajo.cl",
          url: "https://teletrabajo.cl/cv-para-mayores-de-50-plantilla-y-estrategias-para-destacar-tu-experiencia/",
          accessedAt: "2026-08-11",
        },
        {
          title: "Cómo encontrar trabajo después de un periodo largo",
          publisher: "Elena Arnaiz",
          url: "https://elenaarnaiz.es/como-encontrar-trabajo/",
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
