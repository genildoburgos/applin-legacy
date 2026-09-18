import { BlogChecklist, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoEstagioTecnologiaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que recrutadores de estágio em tecnologia realmente avaliam
        </h2>
        <p>
          Em programas de estágio em TI e desenvolvimento de software, recrutadores e líderes técnicos não esperam anos de experiência formal em carteira. O foco da avaliação é a <strong>capacidade de aprendizado rápido</strong>, <strong>fundamentos sólidos de computação</strong> e <strong>proatividade comprovada por projetos práticos</strong>.
        </p>
        <p>
          Muitos estudantes cometem o erro de enviar um currículo vazio ou genérico, acreditando que não têm nada a apresentar por ainda estarem no início da faculdade. No entanto, projetos acadêmicos bem estruturados, repositórios com documentação clara no GitHub e participação em comunidades ou empresas juniores pesam significativamente na triagem.
        </p>
        <p>
          Para entender as regras gerais de formatação e compatibilidade com filtros de recrutamento, confira também nosso guia sobre <BlogInlineLink href="/blog/curriculo-para-estagio-como-fazer">currículo para estágio</BlogInlineLink> e as particularidades do <BlogInlineLink href="/blog/curriculo-para-programador-junior">currículo para programador júnior</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura recomendada para o currículo de estágio em TI
        </h2>
        <p>
          Mantenha o documento em uma única página e com formato de coluna única, garantindo leitura fluida tanto para recrutadores quanto para sistemas ATS (como Gupy e Kenoby):
        </p>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho Completo:</strong> Nome, cidade, e-mail profissional, telefone e links clicáveis para LinkedIn e GitHub.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo Direto:</strong> Declaração clara da área de interesse (ex: Estágio em Desenvolvimento Web, Estágio em Análise de Dados).</span>,
            <span key="formacao"><strong className="text-foreground">Formação Acadêmica:</strong> Nome do curso, instituição de ensino e mês/ano previsto de formatura (informação obrigatória em estágios).</span>,
            <span key="projetos"><strong className="text-foreground">Projetos Práticos:</strong> 2 a 3 projetos acadêmicos ou pessoais com descrição do problema, tecnologias aplicadas e link para o código.</span>,
            <span key="stack"><strong className="text-foreground">Conhecimentos Técnicos:</strong> Linguagens, frameworks, bancos de dados e ferramentas organizados por domínio.</span>,
            <span key="cursos"><strong className="text-foreground">Cursos Complementares:</strong> Bootcamps, certificações introdutórias e eventos acadêmicos relevantes.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como transformar projetos acadêmicos e pessoais em experiência real
        </h2>
        <p>
          Em vez de apenas listar o nome de uma disciplina da faculdade, apresente os trabalhos práticos usando o método de ação e resultado:
        </p>
        <BlogExampleBox title="Exemplo prático de descrição de projeto para estágio">
          <div className="space-y-2 text-foreground">
            <p className="font-semibold">Sistema Web de Controle de Estoque (Projeto Acadêmico)</p>
            <p className="text-sm text-muted-foreground">Tecnologias: TypeScript, React, Node.js, SQLite | Deploy na Vercel e código no GitHub</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              <li>Desenvolvimento de interface responsiva com validação de formulários e filtros de busca por categoria.</li>
              <li>Construção de API RESTful para operações de CRUD com persistência em banco relacional.</li>
              <li>Implementação de testes unitários básicos cobrindo os fluxos críticos de entrada e saída de dados.</li>
            </ul>
          </div>
        </BlogExampleBox>
      </section>
    </div>
  );
}