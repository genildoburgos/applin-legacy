import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoPrimeiroEmpregoSemExperienciaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como fazer currículo para primeiro emprego sem experiência
        </h2>
        <p>
          Um <strong>currículo para primeiro emprego</strong> deve mostrar organização, escolaridade, cursos, disponibilidade e sinais de responsabilidade. Você não precisa inventar experiência para parecer pronto. Precisa apresentar bem o que já fez: atividades escolares, cursos livres, trabalho voluntário, ajuda em negócio familiar, projetos e participação em grupos.
        </p>
        <p>
          Para vagas de Jovem Aprendiz, o próprio programa de aprendizagem profissional existe para formar jovens no ambiente de trabalho. Isso reforça a lógica do currículo: potencial, postura, comunicação e vontade de aprender são importantes, mas precisam aparecer com exemplos concretos.
        </p>
        <p>
          A página comercial relacionada é <BlogInlineLink href="/curriculo-primeiro-emprego">currículo primeiro emprego</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal para primeiro emprego
        </h2>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho:</strong> nome completo, cidade/bairro, telefone com WhatsApp e e-mail profissional.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> vaga desejada, como Jovem Aprendiz Administrativo, Auxiliar de Loja ou Atendimento.</span>,
            <span key="escolaridade"><strong className="text-foreground">Escolaridade:</strong> escola, série/ano, conclusão ou previsão de conclusão.</span>,
            <span key="cursos"><strong className="text-foreground">Cursos:</strong> informática, Excel, atendimento, idiomas, operador de caixa, pacote Office ou cursos online.</span>,
            <span key="vivencias"><strong className="text-foreground">Vivências:</strong> voluntariado, projetos escolares, eventos, grêmio, feira de ciências ou apoio em negócio familiar.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> comunicação, organização, pontualidade e aprendizado, sempre com contexto.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelos de objetivo para primeiro emprego
        </h2>
        <BlogExampleBox title="Objetivos copiáveis">
          <ul className="list-disc space-y-2 pl-6">
            <li><em>Objetivo: Vaga de Jovem Aprendiz Administrativo.</em></li>
            <li><em>Objetivo: Primeiro emprego em Atendimento ao Cliente ou Auxiliar de Loja.</em></li>
            <li><em>Objetivo: Auxiliar de Escritório / Rotinas Administrativas.</em></li>
            <li><em>Objetivo: Operador de Caixa Júnior / Atendimento Presencial.</em></li>
            <li><em>Objetivo: Repositor / Estoque / Apoio Operacional.</em></li>
          </ul>
        </BlogExampleBox>
        <p>
          Evite objetivo muito emocional. O recrutador precisa saber onde você pode ser encaixado.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que colocar no lugar da experiência profissional
        </h2>
        <p>
          Se você nunca trabalhou, use uma seção chamada <strong>Vivências e atividades complementares</strong>. Ela deve mostrar comportamento profissional sem fingir vínculo formal.
        </p>
        <BlogExampleBox title="Exemplo para colocar no currículo">
          <p className="font-semibold text-foreground">Projeto escolar: Feira de Ciências | 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organização de apresentação em grupo sobre sustentabilidade e reciclagem.</li>
            <li>Pesquisa de informações, montagem de slides e atendimento aos visitantes da feira.</li>
            <li>Controle de tarefas do grupo e entrega da apresentação dentro do prazo definido.</li>
          </ul>
          <p className="font-semibold text-foreground">Apoio em negócio familiar | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes por WhatsApp e presencialmente.</li>
            <li>Organização de produtos, conferência simples de estoque e anotação de pedidos.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como apresentar cursos e habilidades
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Informática",
              recommended: "Excel básico, Word, Google Docs, digitação e navegação web.",
              avoid: "Informática avançada sem saber explicar ferramentas.",
            },
            {
              label: "Atendimento",
              recommended: "Comunicação com clientes, organização de fila, WhatsApp Business, registro de pedidos.",
              avoid: "Dizer apenas que é comunicativo sem exemplo.",
            },
            {
              label: "Idiomas",
              recommended: "Inglês básico, intermediário ou avançado, sem exagerar fluência.",
              avoid: "Colocar inglês fluente se não consegue conversar na entrevista.",
            },
            {
              label: "Comportamento",
              recommended: "Pontualidade comprovada por atividades, projetos e compromissos.",
              avoid: "Lista solta de adjetivos: esforçado, proativo, responsável.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo simples de currículo primeiro emprego
        </h2>
        <BlogExampleBox title="Estrutura completa">
          <p className="font-semibold text-foreground">Nome Sobrenome</p>
          <p>Bairro, Cidade - UF | (00) 00000-0000 | email.profissional@email.com</p>
          <p className="font-semibold text-foreground">Objetivo</p>
          <p>Jovem Aprendiz Administrativo / Primeiro Emprego em Atendimento.</p>
          <p className="font-semibold text-foreground">Escolaridade</p>
          <p>Ensino Médio em andamento - Escola Exemplo | Previsão de conclusão: 2027.</p>
          <p className="font-semibold text-foreground">Cursos</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Informática básica: Word, Excel e navegação web.</li>
            <li>Atendimento ao cliente - Curso online, 2026.</li>
          </ul>
          <p className="font-semibold text-foreground">Vivências</p>
          <p>Apoio em evento escolar: recepção de visitantes, organização de material e controle de lista de presença.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "O e-mail está profissional e sem apelidos?",
            "O objetivo cita uma vaga ou área clara?",
            "A escolaridade tem escola, série e previsão de conclusão?",
            "Cursos e atividades têm nome, contexto e ano?",
            "O currículo cabe em 1 página?",
            "O arquivo está nomeado como Curriculo_Nome_Sobrenome.pdf?",
            "Telefone e WhatsApp foram revisados?",
          ]}
        />
        <p>
          Se você também está buscando estágio, leia o guia de <BlogInlineLink href="/blog/curriculo-para-estagio-como-fazer">currículo para estágio sem experiência</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
