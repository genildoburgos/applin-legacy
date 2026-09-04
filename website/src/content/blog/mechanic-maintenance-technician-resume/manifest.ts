import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "mechanic-maintenance-technician-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-mecanico-tecnico-manutencao",
      status: "draft",
      title: "Currículo para mecânico ou técnico de manutenção",
      description: "Organize equipamentos, diagnóstico, manutenção preventiva e corretiva, ferramentas e segurança no currículo técnico.",
      excerpt: "Mostre equipamentos, diagnóstico e manutenção preventiva ou corretiva com contexto.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para mecânico ou técnico de manutenção?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "electrician-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo de mecânico ou técnico de manutenção deve mostrar quais equipamentos, processos e ferramentas você realmente conheceu. Organize diagnóstico, manutenção preventiva ou corretiva, ordens de serviço, leitura técnica e segurança por contexto, sem presumir que experiência elétrica ou industrial seja universal.",
      tags: ["currículo mecânico de manutenção", "manutenção preventiva", "diagnóstico de falhas"],
      faq: [
        { question: "Preciso saber elétrica para trabalhar com manutenção?", answer: "Somente se a vaga e sua experiência incluírem esse trabalho. Não associe automaticamente elétrica ao cargo de mecânico; descreva a competência apenas quando puder explicar onde e como a utilizou." },
        { question: "Como colocar manutenção preventiva no currículo?", answer: "Informe o equipamento ou ambiente, a rotina realizada e o registro utilizado. Por exemplo: Apoiei inspeções e lubrificação preventiva em [equipamento], seguindo checklist do setor." },
        { question: "Como descrever experiência informal?", answer: "Use um título honesto, como Mecânico autônomo, indique o período aproximado e descreva serviços, equipamentos e tarefas reais. Não invente clientes, resultados ou vínculo empregatício." },
        { question: "Devo colocar todas as ferramentas que conheço?", answer: "Não. Priorize ferramentas manuais, instrumentos, sistemas e equipamentos relacionados à vaga e que você realmente utilizou. Uma lista menor e explicável é mais útil que uma relação extensa." },
      ],
      editorial: {
        source: "internal",        priority: "B",
        primaryKeyword: "currículo mecânico de manutenção",
        secondaryKeywords: ["currículo técnico manutenção", "habilidades mecânico currículo", "manutenção preventiva currículo", "diagnóstico de falhas currículo"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Experiência profissional", url: "https://www.livecareer.com.br/curriculo/experiencia-profissional" },
        { title: "Create a Strong Resume", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/" },
        { title: "Como descrever atividades desenvolvidas no currículo", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-descrever-atividades-desenvolvidas-curriculo" },
      ],
    },
  },
});
