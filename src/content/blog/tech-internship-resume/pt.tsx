import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoEstagioTecnologiaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que recrutadores e tech leads realmente avaliam no estágio de TI
        </h2>
        <p>
          Em programas de estágio em tecnologia — seja em desenvolvimento de software, ciência de dados, infraestrutura ou qualidade (QA) —, nem recrutadores de RH nem líderes técnicos esperam anos de carteira assinada. O objetivo do estágio é conectar estudantes em formação com equipes ativas, avaliando <strong>capacidade de aprendizado rápido</strong>, <strong>fundamentos sólidos de computação</strong> e <strong>proatividade comprovada por código funcional</strong>.
        </p>
        <p>
          O maior erro cometido por estudantes de Ciência da Computação, Sistemas de Informação e Análise e Desenvolvimento de Sistemas é enviar um currículo em branco ou resumido a uma lista de disciplinas da faculdade. Para quem contrata, o diferencial entre dezenas de candidatos está na capacidade de demonstrar que você já abriu um editor de código, enfrentou erros de sintaxe, versionou commits com Git e colocou algo para funcionar na web.
        </p>
        <p>
          Além da avaliação humana, a maioria das empresas de tecnologia utiliza sistemas de triagem automatizada (ATS), como Gupy, Kenoby e Greenhouse. Esses sistemas realizam a leitura textual do PDF em busca de palavras-chave da stack exigida na vaga. Se você domina React e Node.js mas apenas coloca o link do seu GitHub sem escrever essas tecnologias de forma legível no corpo do currículo, o algoritmo pode descartar sua candidatura antes mesmo de um engenheiro abrir seus repositórios.
        </p>
        <p>
          Para entender os padrões de formatação limpa e estrutura de carreira, confira também nosso <BlogInlineLink href="/blog/curriculo-para-estagio-como-fazer">guia geral de currículo para estágio</BlogInlineLink> e os detalhes de evolução para o <BlogInlineLink href="/blog/curriculo-para-programador-junior">currículo para programador júnior</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal para o currículo de estágio tech (Passo a passo)
        </h2>
        <p>
          Mantenha o documento em <strong>página única</strong>, com formatação cronológica inversa, coluna única e fontes profissionais (como Inter, Arial ou Calibri). Evite barras de progresso que atribuem porcentagens a conhecimentos (como &ldquo;JavaScript 70%&rdquo;) ou layouts com duas colunas que confundem a inteligência artificial dos sistemas de triagem. A hierarquia recomendada é:
        </p>
        <BlogChecklist
          items={[
            <span key="cabecalho"><strong className="text-foreground">Cabeçalho com Links Ativos:</strong> Nome completo, cidade/estado, telefone com DDD, e-mail profissional e links clicáveis para seu perfil do LinkedIn e GitHub.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo Técnico Direto:</strong> 1 linha definindo a trilha de interesse (ex: Estágio em Desenvolvimento Web Front-end | React e TypeScript).</span>,
            <span key="formacao"><strong className="text-foreground">Formação Acadêmica:</strong> Nome do curso superior ou técnico, universidade, período atual e mês/ano previsto de formatura (dado obrigatório para contratos de estágio).</span>,
            <span key="competencias"><strong className="text-foreground">Competências Técnicas (Stack):</strong> Linguagens, bibliotecas, bancos de dados, versionamento e ferramentas organizadas por categorias.</span>,
            <span key="projetos"><strong className="text-foreground">Projetos em Destaque:</strong> 2 a 3 projetos práticos com contexto do problema, tecnologias usadas, deploy ativo e código aberto.</span>,
            <span key="extracurriculares"><strong className="text-foreground">Atividades Complementares & Cursos:</strong> Iniciação científica, monitoria acadêmica, Empresa Júnior, maratonas de programação ou certificações de bootcamps.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelos de objetivo profissional para estágio tech (Prontos para copiar)
        </h2>
        <p>
          O objetivo não é lugar para declarações subjetivas como &ldquo;procuro uma oportunidade para crescer e somar na empresa&rdquo;. Recrutadores técnicos gastam menos de 10 segundos na primeira triagem e querem saber exatamente em qual vaga alocar seu perfil. Seja específico sobre a área e sua stack base:
        </p>
        <BlogExampleBox title="Modelos de objetivo técnico por área">
          <ul className="list-disc space-y-3 pl-6">
            <li>
              <strong>Foco em Desenvolvimento Front-end:</strong>{" "}
              &ldquo;Estágio em Desenvolvimento Front-end | React, TypeScript, Tailwind CSS e consumo de APIs REST.&rdquo;
            </li>
            <li>
              <strong>Foco em Desenvolvimento Back-end:</strong>{" "}
              &ldquo;Estágio em Desenvolvimento Back-end | Node.js, Express, modelagem de bancos relacionais (PostgreSQL) e testes unitários.&rdquo;
            </li>
            <li>
              <strong>Foco em Desenvolvimento Full Stack:</strong>{" "}
              &ldquo;Estágio em Engenharia de Software / Full Stack | JavaScript, TypeScript, Next.js, APIs RESTful e versionamento com Git.&rdquo;
            </li>
            <li>
              <strong>Foco em Ciência de Dados / Business Intelligence:</strong>{" "}
              &ldquo;Estágio em Dados e Analytics | Python (Pandas, NumPy), consultas SQL avançadas e construção de dashboards no Power BI.&rdquo;
            </li>
            <li>
              <strong>Foco em Qualidade de Software (QA):</strong>{" "}
              &ldquo;Estágio em Testes e QA | Criação de casos de teste funcionais, automação básica com Cypress/Selenium e metodologias ágeis.&rdquo;
            </li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como organizar as competências técnicas sem parecer superficial
        </h2>
        <p>
          Muitos estudantes copiam listas com dezenas de siglas encontradas na internet (de C++ a Kubernetes), gerando desconfiança imediata no entrevistador técnico. Agrupe apenas as ferramentas com as quais você já teve contato prático em projetos acadêmicos ou estudos estruturados:
        </p>
        <BlogExampleBox title="Exemplo de organização de stack para estágio">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Linguagens de Programação:</strong> JavaScript (ES6+), TypeScript, Python, Java básico, SQL.
            </li>
            <li>
              <strong>Desenvolvimento Web & Front-end:</strong> React, Next.js, HTML5 semântico, CSS3, Tailwind CSS, consumo de APIs Fetch/Axios.
            </li>
            <li>
              <strong>Back-end & Persistência:</strong> Node.js, Express, modelagem de dados relacionais (PostgreSQL, SQLite), ORMs (Prisma).
            </li>
            <li>
              <strong>Versionamento & Ferramentas:</strong> Git, GitHub (branches, pull requests, conventional commits), Docker básico, Postman, VS Code, Linux.
            </li>
            <li>
              <strong>Conceitos & Práticas:</strong> Lógica de programação, Programação Orientada a Objetos (POO), Estruturas de Dados, Arquitetura REST, Scrum/Kanban.
            </li>
          </ul>
        </BlogExampleBox>
        <p>
          <strong>Regra de Ouro Applin:</strong> Se uma tecnologia está listada na sua seção de competências, ela obrigatoriamente deve reaparecer na descrição de algum projeto abaixo ou na sua formação. Isso valida a coerência do documento diante do algoritmo ATS e do tech lead.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como transformar projetos acadêmicos e pessoais em experiência comprovada
        </h2>
        <p>
          Na ausência de empregos anteriores com carteira assinada, <strong>seus projetos são a sua experiência profissional</strong>. Descreva-os utilizando a estrutura de contexto, decisões técnicas e resultados:
        </p>
        <BlogExampleBox title="Exemplos de projetos detalhados no currículo">
          <div className="space-y-6 text-foreground">
            <div>
              <p className="font-semibold text-lg">
                Gerenciador de Tarefas e Produtividade Acadêmica (Projeto Autoral Full Stack)
              </p>
              <p className="text-sm text-muted-foreground mb-2">
                Stack: TypeScript, React, Tailwind CSS, Node.js, SQLite, Prisma | Deploy na Vercel e Render
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>
                  Desenvolvimento de aplicação SPA com autenticação de usuários, criação de quadros estilo Kanban e categorização por prioridade.
                </li>
                <li>
                  Construção de API REST em Node.js com validação de dados via Zod e persistência relacional com ORM Prisma.
                </li>
                <li>
                  Implementação de filtros de busca em tempo real e interface responsiva para dispositivos móveis com Tailwind CSS.
                </li>
                <li>
                  Código versionado com Git, documentação completa de endpoints no README e deploy contínuo integrado com GitHub Actions.
                </li>
                <li>
                  <strong>Demo Online:</strong> https://task-manager-demo.vercel.app | <strong>Repositório:</strong> github.com/seuusuario/task-manager
                </li>
              </ul>
            </div>

            <div className="border-t pt-4">
              <p className="font-semibold text-lg">
                Dashboard de Análise de Evasão Escolar (Projeto Acadêmico de Extensão)
              </p>
              <p className="text-sm text-muted-foreground mb-2">
                Stack: Python, Pandas, Matplotlib, SQL, Power BI | Repositório no GitHub
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>
                  Tratamento e limpeza de base de dados pública com mais de 50 mil registros de matrículas utilizando scripts em Python e Pandas.
                </li>
                <li>
                  Criação de consultas SQL estruturadas para cruzar índices socioeconômicos com frequência escolar dos alunos.
                </li>
                <li>
                  Desenvolvimento de painel interativo no Power BI com gráficos de tendência, apresentado à coordenação pedagógica da faculdade.
                </li>
                <li>
                  <strong>Repositório com Análise:</strong> github.com/seuusuario/analise-dados-evasao
                </li>
              </ul>
            </div>
          </div>
        </BlogExampleBox>
        <p>
          Certifique-se de que cada repositório citado no GitHub possua um arquivo <code>README.md</code> impecável: com descrição clara do propósito da aplicação, lista de tecnologias necessárias, instruções passo a passo para execução local (<code>npm install</code> e <code>npm run dev</code>) e, se possível, uma imagem ou GIF demonstrando o sistema em funcionamento.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Tabela comparativa: O que fazer vs. O que evitar no currículo tech
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Projetos Práticos",
              recommended:
                "Descrever 2 ou 3 projetos com contexto, tecnologias aplicadas, problemas resolvidos e links diretos para código no GitHub e deploy ativo.",
              avoid:
                "Listar apenas trabalhos genéricos de aula sem código aberto ou copiar tutoriais básicos sem adicionar nenhuma funcionalidade própria.",
            },
            {
              label: "Stack & Tecnologias",
              recommended:
                "Agrupar tecnologias por categorias (Front-end, Back-end, Bancos de Dados) e citar ferramentas que você realmente utilizou na prática.",
              avoid:
                "Incluir dezenas de siglas aleatórias ou usar gráficos de barras com porcentagens fictícias de proficiência.",
            },
            {
              label: "Formação Acadêmica",
              recommended:
                "Destacar curso, instituição, período atual e mês/ano previsto de formatura de forma clara no topo do currículo.",
              avoid:
                "Omitir a data prevista de formatura — informação legalmente obrigatória para que a empresa possa formalizar o Termo de Compromisso de Estágio.",
            },
            {
              label: "Presença Digital",
              recommended:
                "Manter LinkedIn com histórico acadêmico completo e perfil do GitHub com repositórios públicos organizados e README explicativo.",
              avoid:
                "Compartilhar link de GitHub vazio, com repositórios privados ou sem nenhuma instrução de como executar a aplicação.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo completo de currículo de estágio em TI (Para copiar e adaptar)
        </h2>
        <p>
          Veja como todas essas seções se conectam em um currículo pronto de um candidato sem experiência corporativa prévia:
        </p>
        <BlogExampleBox title="Modelo de currículo pronto para estudantes de tecnologia">
          <div className="space-y-4 text-foreground text-sm">
            <div>
              <p className="font-bold text-base">LUCAS SILVEIRA</p>
              <p className="text-muted-foreground">
                São Paulo, SP | (11) 98765-4321 | lucas.silveira.dev@gmail.com | linkedin.com/in/lucassilveiradev | github.com/lucassilveiradev
              </p>
            </div>

            <div>
              <p className="font-bold text-foreground border-b pb-1">OBJETIVO PROFISSIONAL</p>
              <p className="text-muted-foreground mt-1">
                Estágio em Desenvolvimento de Software / Front-end | React, TypeScript, Next.js e Tailwind CSS.
              </p>
            </div>

            <div>
              <p className="font-bold text-foreground border-b pb-1">FORMAÇÃO ACADÊMICA</p>
              <div className="mt-1">
                <p className="font-semibold">Bacharelado em Ciência da Computação</p>
                <p className="text-muted-foreground">Universidade Anhembi Morumbi — 4º período | Conclusão Prevista: Dezembro/2028</p>
              </div>
            </div>

            <div>
              <p className="font-bold text-foreground border-b pb-1">COMPETÊNCIAS TÉCNICAS</p>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground">
                <li><strong>Linguagens:</strong> JavaScript (ES6+), TypeScript, Python básico, SQL.</li>
                <li><strong>Front-end:</strong> React, Next.js, HTML5, CSS3, Tailwind CSS, integração de APIs REST.</li>
                <li><strong>Back-end & Dados:</strong> Node.js, Express, PostgreSQL, modelagem com Prisma ORM.</li>
                <li><strong>Ferramentas & Metodologias:</strong> Git, GitHub, Docker básico, Postman, Linux, Scrum/Kanban.</li>
              </ul>
            </div>

            <div>
              <p className="font-bold text-foreground border-b pb-1">PROJETOS EM DESTAQUE</p>
              <div className="mt-2 space-y-3">
                <div>
                  <p className="font-semibold">Plataforma Web de Venda de Ingressos Universitários (Projeto Autoral)</p>
                  <p className="text-xs text-muted-foreground">React, TypeScript, Tailwind, Node.js, PostgreSQL | Deploy Vercel</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground text-xs mt-1">
                    <li>Construção de interface responsiva com catálogo de eventos, filtros por data e carrinho de compras.</li>
                    <li>Desenvolvimento de API REST em Node.js com rotas de cadastro de eventos e validação de ingressos.</li>
                    <li>Link: ingressos-uni.vercel.app | GitHub: github.com/lucassilveiradev/ingressos-universitarios</li>
                  </ul>
                </div>
                <div>
                  <p className="font-semibold">Bot de Notificação de Vagas de Tecnologia (Projeto Pessoal)</p>
                  <p className="text-xs text-muted-foreground">Python, Requests, BeautifulSoup, Telegram Bot API</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground text-xs mt-1">
                    <li>Script automatizado para monitorar páginas de carreiras e alertar novas oportunidades de estágio em canal do Telegram.</li>
                    <li>GitHub: github.com/lucassilveiradev/tech-jobs-telegram-bot</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <p className="font-bold text-foreground border-b pb-1">CURSOS & ATIVIDADES EXTRACURRICULARES</p>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground text-xs">
                <li><strong>Monitoria Acadêmica de Algoritmos e Estruturas de Dados:</strong> Auxílio semanal a turmas de 1º semestre em lógica e depuração (2025 – 2026).</li>
                <li><strong>Curso de Especialização em React e TypeScript:</strong> 60 horas — Plataforma Alura / Rocketseat (2025).</li>
                <li><strong>Participação em Maratona Universitária de Programação (SBC):</strong> 2025.</li>
              </ul>
            </div>
          </div>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de submeter seu currículo de estágio
        </h2>
        <p>
          Antes de anexar o arquivo na Gupy ou enviar para um recrutador pelo LinkedIn, passe por esta verificação final de qualidade:
        </p>
        <BlogChecklist
          items={[
            <span key="data-formatura"><strong className="text-foreground">Previsão de formatura:</strong> Mês e ano de conclusão estão visíveis na seção de educação?</span>,
            <span key="links-ativos"><strong className="text-foreground">Links clicáveis:</strong> Os links do GitHub e LinkedIn funcionam corretamente quando clicados no PDF?</span>,
            <span key="repositorios-publicos"><strong className="text-foreground">Repositórios públicos:</strong> Os projetos citados estão públicos e possuem README com instruções de execução?</span>,
            <span key="texto-ats"><strong className="text-foreground">Compatibilidade ATS:</strong> O currículo foi gerado em PDF texto pesquisável (e não como imagem achatada ou exportada do Photoshop)?</span>,
            <span key="aderencia-vaga"><strong className="text-foreground">Aderência à vaga:</strong> As tecnologias pedidas na vaga aparecem citadas de forma literal no seu objetivo e nas competências?</span>,
          ]}
        />
        <p>
          Se você quer aprender mais sobre como contornar os filtros de plataformas de recrutamento, confira nosso guia sobre <BlogInlineLink href="/blog/como-passar-na-gupy-dicas-curriculo">como passar na triagem da Gupy</BlogInlineLink> e nosso passo a passo sobre <BlogInlineLink href="/blog/curriculo-simples-pronto">como fazer um currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}