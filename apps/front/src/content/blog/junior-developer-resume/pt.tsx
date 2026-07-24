import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaProgramadorJuniorContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que recrutadores esperam de um programador júnior
        </h2>
        <p>
          Um <strong>currículo para programador júnior</strong> precisa provar três coisas: você entende fundamentos, já construiu algo prático e sabe explicar seu papel em projetos. A disputa em tecnologia é alta, então listar uma pilha enorme de ferramentas não basta. O recrutador quer identificar rapidamente sua stack principal, seu nível real e evidências de prática.
        </p>
        <p>
          Para ATS, a regra é ainda mais direta: as tecnologias precisam aparecer como texto. Um link para GitHub é útil para avaliação técnica, mas o sistema de triagem não vai abrir cada repositório para descobrir se você usou React, Node.js, PostgreSQL ou Docker.
        </p>
        <p>
          Se quiser uma página comercial focada nesse público, veja <BlogInlineLink href="/curriculo-programador-junior">currículo para programador júnior</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal para currículo dev júnior
        </h2>
        <BlogChecklist
          items={[
            <span key="cabecalho"><strong className="text-foreground">Cabeçalho:</strong> nome, cidade, e-mail, telefone, LinkedIn, GitHub e portfólio.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> cargo e stack principal, como Desenvolvedor Front-end Júnior React/TypeScript.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo técnico:</strong> 3 linhas com foco, stack e tipo de projeto que você já construiu.</span>,
            <span key="stack"><strong className="text-foreground">Stack:</strong> linguagens, frameworks, banco de dados, testes, cloud e ferramentas agrupadas.</span>,
            <span key="projetos"><strong className="text-foreground">Projetos:</strong> descrição do problema, funcionalidades, stack, deploy e seu papel.</span>,
            <span key="formacao"><strong className="text-foreground">Formação:</strong> faculdade, curso técnico, bootcamp, certificações ou cursos relevantes.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como listar stack sem parecer superficial
        </h2>
        <p>
          Stack não deve ser uma lista infinita de nomes. Separe o que você realmente sabe usar do que apenas estudou em aula. Isso evita entrevista constrangedora e melhora a leitura do currículo.
        </p>
        <BlogExampleBox title="Modelo de seção de competências técnicas">
          <ul className="list-disc space-y-1 pl-6">
            <li><strong>Linguagens:</strong> JavaScript, TypeScript, Python.</li>
            <li><strong>Front-end:</strong> React, Next.js, HTML, CSS, Tailwind CSS.</li>
            <li><strong>Back-end:</strong> Node.js, Express, APIs REST, autenticação JWT.</li>
            <li><strong>Banco de dados:</strong> PostgreSQL, MongoDB, modelagem básica.</li>
            <li><strong>Ferramentas:</strong> Git, GitHub, Docker básico, Vercel.</li>
            <li><strong>Testes:</strong> Jest, React Testing Library, testes unitários básicos.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como descrever projetos no currículo
        </h2>
        <p>
          Projeto bom no currículo tem contexto. Escreva para quem não abriu o GitHub ainda: qual problema o projeto resolve, quais funcionalidades existem, quais tecnologias foram usadas e como você tomou decisões técnicas.
        </p>
        <BlogExampleBox title="Exemplo forte de projeto">
          <p className="font-semibold text-foreground">Sistema de controle financeiro pessoal | React, TypeScript, Node.js, PostgreSQL</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Desenvolvimento de aplicação web para cadastro de receitas, despesas e metas mensais.</li>
            <li>Criação de API REST em Node.js com autenticação JWT e persistência em PostgreSQL.</li>
            <li>Implementação de filtros por categoria, dashboard de saldo e validação de formulários.</li>
            <li>Deploy do front-end na Vercel e versionamento do projeto no GitHub com README técnico.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Currículo dev júnior com ou sem experiência formal
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Sem experiência",
              recommended: "Projetos pessoais, freelance pequeno, trabalho acadêmico e contribuição open source com descrição técnica.",
              avoid: "Colocar apenas 'estudante de programação' sem evidências práticas.",
            },
            {
              label: "Com estágio",
              recommended: "Detalhar tarefas reais, tecnologias usadas, bugs corrigidos, rotinas ágeis e entregas da equipe.",
              avoid: "Descrever só 'apoio ao time de desenvolvimento'.",
            },
            {
              label: "Com transição",
              recommended: "Conectar experiência anterior com tecnologia: dados, processos, suporte, automação, produto ou atendimento.",
              avoid: "Apagar toda a carreira anterior e parecer candidato sem bagagem.",
            },
          ]}
        />
        <p>
          Se você está migrando de área, combine este artigo com o guia de <BlogInlineLink href="/blog/curriculo-para-transicao-de-carreira">currículo para transição de carreira</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros que derrubam currículos de dev júnior
        </h2>
        <BlogChecklist
          items={[
            "Listar 30 tecnologias sem ter projetos que demonstrem uso real.",
            "Colocar GitHub no cabeçalho, mas não descrever a stack no corpo do currículo.",
            "Usar porcentagens de habilidade, como React 80% e Python 60%.",
            "Não informar deploy, funcionalidades ou problema resolvido nos projetos.",
            "Usar currículo visual em duas colunas que quebra a leitura de ATS.",
            "Ignorar palavras da vaga, como API REST, SQL, TypeScript, testes ou Docker, quando você realmente domina esses temas.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final para candidatura tech
        </h2>
        <BlogChecklist
          items={[
            "Meu cargo-alvo e stack aparecem no objetivo ou resumo?",
            "Cada projeto mostra problema, stack, funcionalidades e meu papel?",
            "As tecnologias da vaga aparecem no texto quando são reais na minha trajetória?",
            "GitHub, LinkedIn e portfólio estão no cabeçalho e funcionam?",
            "O README dos principais projetos explica instalação, stack e screenshots?",
            "O currículo está em coluna única e texto selecionável?",
          ]}
        />
        <p>
          Para adaptar automaticamente o texto à vaga, veja também <BlogInlineLink href="/blog/como-usar-ia-para-fazer-curriculo">como usar IA para fazer currículo</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
