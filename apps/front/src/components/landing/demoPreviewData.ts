export interface DemoPreviewData {
  profile: {
    name: string;
    role: string;
    location: string;
  };
  job: {
    title: string;
    company: string;
    requirements: string[];
  };
  jobDescription: string;
  score: {
    before: number;
    value: number;
    label: string;
  };
  keywords: {
    matched: string[];
    missing: string[];
  };
  beforeAfter: {
    sectionTitle: string;
    before: string;
    after: string;
  }[];
}

export const demoPreviewData: DemoPreviewData = {
  profile: {
    name: "Ana Martins",
    role: "Assistente Administrativo",
    location: "São Paulo, SP",
  },
  job: {
    title: "Assistente Administrativo",
    company: "Empresa fictícia — Grupo Horizonte",
    requirements: [
      "Gestão de agenda executiva",
      "Controle de planilhas e fluxo documental",
      "Atendimento a clientes internos e externos",
    ],
  },
  jobDescription: `Vaga: Assistente Administrativo
Empresa: Grupo Horizonte
Local: São Paulo, SP (Presencial)

Sobre a vaga:
Estamos em busca de um(a) Assistente Administrativo(a) para atuar no suporte às nossas operações diárias. O profissional será responsável por manter a organização do fluxo documental, controle de planilhas e agendas, garantindo agilidade e precisão nos processos da empresa.

Responsabilidades:
- Realizar a gestão de agenda executiva e controle de prazos da diretoria.
- Fazer o controle de planilhas financeiras e operacionais da área.
- Organizar e manter o fluxo documental físico e digital.
- Prestar atendimento a clientes internos e externos por telefone, e-mail e presencialmente.
- Elaborar relatórios gerenciais simples e realizar lançamentos no sistema SAP.

Requisitos:
- Ensino Médio completo (Ensino Superior em Administração ou áreas afins será um diferencial).
- Experiência prévia em rotinas administrativas.
- Domínio do pacote Office avançado (principalmente Excel para controle de planilhas).
- Conhecimento em sistema SAP.
- Boa comunicação verbal e escrita, capacidade de organização e foco em trabalho em equipe.`,
  score: {
    before: 41,
    value: 84,
    label: "Compatibilidade ATS",
  },
  keywords: {
    matched: [
      "organização de documentos",
      "atendimento ao cliente",
      "controle de planilhas",
      "comunicação",
      "trabalho em equipe",
    ],
    missing: [
      "gestão de agenda",
      "SAP",
      "pacote Office avançado",
      "relatórios gerenciais",
    ],
  },
  beforeAfter: [
    {
      sectionTitle: "Resumo Profissional",
      before: "Profissional com experiência em atendimento e organização de documentos.",
      after: "Assistente Administrativo com 3 anos de experiência em gestão documental, atendimento ao cliente e controle de processos. Domínio de planilhas, organização de agenda executiva e suporte a equipes multidisciplinares.",
    },
    {
      sectionTitle: "Experiência — Bullet principal",
      before: "Organizou documentos e informações internas.",
      after: "Gerenciou fluxo documental de 200+ processos/mês, garantindo rastreabilidade e conformidade com prazos internos via controle em planilhas Excel.",
    },
  ],
};
