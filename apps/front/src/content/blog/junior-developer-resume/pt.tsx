import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaProgramadorJuniorContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que recrutadores esperam de um programador júnior
        </h2>
        <p>
          Um <strong>currículo para programador júnior</strong> precisa provar três coisas: você entende fundamentos de programação, já construiu algo prático que funciona e sabe explicar seu papel em projetos. A disputa por vagas iniciais em tecnologia é acirrada, então apenas listar uma pilha enorme de tecnologias sem comprovação não basta para avançar. O recrutador quer identificar rapidamente sua stack principal, seu nível real de maturidade com código e evidências de prática real.
        </p>
        <p>
          Para os sistemas de triagem ATS, a regra é ainda mais direta: as tecnologias precisam aparecer escritas de forma textual. Um link para o GitHub é útil para a avaliação dos engenheiros seniores na fase técnica, mas o sistema de triagem primário não vai abrir cada repositório seu para descobrir se você utilizou React, Node.js, PostgreSQL ou Docker. Se a palavra-chave não estiver legível no arquivo de texto, você corre o risco de ser eliminado antes de ser avaliado por um humano.
        </p>
        <p>
          Se quiser uma página comercial focada nesse público, veja <BlogInlineLink href="/curriculo-programador-junior">currículo para programador júnior</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal para currículo dev júnior
        </h2>
        <p>
          Organize o layout de forma cronológica inversa e em coluna única. Evite barras de progresso, gráficos de barras coloridas ou layouts de duas colunas que confundem os leitores automáticos. A ordem recomendada de blocos é:
        </p>
        <BlogChecklist
          items={[
            <span key="cabecalho"><strong className="text-foreground">Cabeçalho Técnico:</strong> Nome completo, cidade, e-mail, telefone, link do LinkedIn e link do GitHub (com link ativo).</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo Profissional:</strong> Direto, contendo o cargo desejado e sua especialidade primária (ex: Desenvolvedor Front-end Júnior - React/TypeScript).</span>,
            <span key="resumo"><strong className="text-foreground">Resumo Profissional:</strong> 3 a 4 linhas sintetizando seu tempo de estudo/prática, stack principal e projetos desenvolvidos com deploy.</span>,
            <span key="stack"><strong className="text-foreground">Competências Técnicas (Stack):</strong> Linguagens, frameworks, bancos de dados, testes e ferramentas divididos por categorias.</span>,
            <span key="projetos"><strong className="text-foreground">Projetos em Destaque:</strong> Descrição de 2 a 3 projetos práticos contendo o problema resolvido, stack e link de deploy ativo.</span>,
            <span key="formacao"><strong className="text-foreground">Formação Acadêmica & Cursos:</strong> Faculdade, cursos técnicos, bootcamps ou certificações oficiais (com instituição e ano de conclusão).</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como estruturar o Objetivo Profissional (com 3 modelos prontos)
        </h2>
        <p>
          O objetivo deve ser curto — apenas uma linha contendo a vaga exata declarada na vaga e as tecnologias que você domina. Evite clichês como {"\"desejo colaborar com a empresa\""}. Veja três modelos práticos prontos para você copiar e adaptar:
        </p>
        <BlogExampleBox title="Modelos de objetivo profissional">
          <ul className="list-disc space-y-3 pl-6">
            <li><strong>Foco em Front-end:</strong> {"\"Desenvolvedor Front-end Júnior | React, TypeScript, Tailwind CSS e integração de APIs REST.\""}</li>
            <li><strong>Foco em Back-end:</strong> {"\"Desenvolvedor Back-end Júnior | Node.js, Express, PostgreSQL, MongoDB e testes unitários com Jest.\""}</li>
            <li><strong>Foco em Full Stack:</strong> {"\"Desenvolvedor Full Stack Júnior | Stack React/Node.js, bancos de dados relacionais e deploys em nuvem.\""}</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como listar stack sem parecer superficial (E-E-A-T)
        </h2>
        <p>
          Listar 30 tecnologias no cabeçalho sem nenhum projeto correspondente transmite amadorismo. Agrupe as tecnologias por proximidade arquitetônica para facilitar a leitura rápida de recrutadores de RH.
        </p>
        <BlogExampleBox title="Modelo de seção de competências técnicas">
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Linguagens:</strong> JavaScript (ES6+), TypeScript, Python.</li>
            <li><strong>Front-end:</strong> React, Next.js, HTML5, CSS3, Tailwind CSS.</li>
            <li><strong>Back-end & APIs:</strong> Node.js, Express, desenvolvimento de APIs RESTful, autenticação JWT.</li>
            <li><strong>Bancos de Dados:</strong> PostgreSQL, MySQL, MongoDB, modelagem de dados relacionais e não-relacionais.</li>
            <li><strong>DevOps & Ferramentas:</strong> Git, GitHub, Docker básico, conteinerização de APIs, Vercel, Railway.</li>
            <li><strong>Testes Unitários:</strong> Jest, React Testing Library, escrita de testes automatizados básicos.</li>
          </ul>
        </BlogExampleBox>
        <p>
          <strong>Dica Applin:</strong> As tecnologias listadas acima devem aparecer também nas descrições de projetos abaixo. Se você diz que domina Docker, mas nenhum projeto descreve como você usou Docker na prática, a informação perde credibilidade.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como descrever projetos no currículo (Com Exemplo Prático)
        </h2>
        <p>
          Projeto bom no currículo tem contexto. Descreva-os pensando em quem ainda não abriu seu repositório: explique qual problema a aplicação resolve, as funcionalidades principais criadas, as ferramentas de infraestrutura e banco e as decisões tomadas.
        </p>
        <BlogExampleBox title="Exemplo de descrição de projeto completo">
          <p className="font-semibold text-foreground">Plataforma de Agendamentos e Vendas Online | React, Node.js, Prisma, PostgreSQL, Docker</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Desenvolvimento de aplicação de agendamento de serviços, eliminando conflitos de horários com verificação em tempo real.</li>
            <li>Construção de API REST em Node.js documentada, com rotas protegidas por JWT e criptografia de senhas (bcrypt).</li>
            <li>Modelagem de banco de dados relacional PostgreSQL usando ORM Prisma para gerenciar usuários, horários e pagamentos.</li>
            <li>Criação de contêineres Docker para isolar ambiente de desenvolvimento local e deploy do banco de dados na nuvem.</li>
            <li>Deploy contínuo (CI/CD) do front-end na Vercel e do back-end na nuvem Railway, com monitoramento ativo de logs.</li>
            <li><strong>Link do Projeto:</strong> https://meuprojetoagendamento.com.br | <strong>GitHub:</strong> github.com/seuusuario/projeto-agendamentos</li>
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
              recommended: "Destaque projetos pessoais robustos, freelances menores para comércios locais, trabalhos acadêmicos de destaque ou contribuições para projetos open source no GitHub.",
              avoid: "Listar apenas 'estudante de sistemas' ou copiar código do bootcamp sem criar nenhuma modificação autoral.",
            },
            {
              label: "Com estágio técnico",
              recommended: "Explique demandas reais do dia a dia, como correção de bugs em produção, documentação de endpoints de APIs, refatoração de componentes legados e rotinas em metodologias ágeis (Scrum/Kanban).",
              avoid: "Limitar-se a descrever 'atividades genéricas de suporte' ou 'auxílio à equipe de tecnologia'.",
            },
            {
              label: "Com transição de carreira",
              recommended: "Conecte sua bagagem corporativa anterior com o papel técnico: por exemplo, como suas competências em finanças, gestão, dados ou suporte ao cliente facilitam o entendimento de regras de negócios na programação.",
              avoid: "Deletar todo o seu histórico profissional anterior, passando a falsa impressão de que você nunca trabalhou na vida.",
            },
          ]}
        />
        <p>
          Se você está realizando transição de carreira de outro setor, consulte também o nosso guia completo de <BlogInlineLink href="/blog/curriculo-para-transicao-de-carreira">currículo para transição de carreira</BlogInlineLink> para saber como transferir competências.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros técnicos que derrubam currículos de desenvolvedores
        </h2>
        <BlogChecklist
          items={[
            "Listar ferramentas de design como Figma ou Photoshop sob a categoria de 'Linguagens de Programação'.",
            "Inserir porcentagens arbitrárias de conhecimento (ex: React 85%, TypeScript 60%), o que não faz sentido técnico e abre brecha para questionamentos na entrevista.",
            "Não indicar os links de deploy funcionando (como Vercel, Netlify, Railway, Heroku) ou deixar o link do GitHub quebrado no cabeçalho.",
            "Esquecer de documentar o README do GitHub com instruções claras de como clonar, instalar dependências e rodar o projeto localmente.",
            "Utilizar layouts de duas colunas com elementos flutuantes ou imagens pesadas, que frequentemente quebram a extração de dados dos leitores ATS.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final para candidatura tech
        </h2>
        <BlogChecklist
          items={[
            "Meu cargo-alvo e stack prioritária aparecem explicitamente no objetivo profissional?",
            "Meus principais projetos de destaque têm links de deploy funcionando e código público?",
            "As palavras-chave exigidas na vaga aparecem de forma natural no texto (quando dominadas)?",
            "LinkedIn, GitHub e portfólio estão com links ativos no cabeçalho?",
            "O repositório do projeto no GitHub contém README bem estruturado com screenshots e stack?",
            "O arquivo final está em formato PDF com texto selecionável e coluna única?",
          ]}
        />
        <p>
          Para adaptar o vocabulário técnico de forma customizada a cada vaga aberta, leia nosso artigo de <BlogInlineLink href="/blog/como-usar-ia-para-fazer-curriculo">como usar IA para fazer currículo sem inventar dados</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
