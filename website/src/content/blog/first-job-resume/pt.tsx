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
          Consulte também o guia de <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo para primeiro emprego</BlogInlineLink>.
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
        <BlogExampleBox title="Projeto escolar">
          <p className="font-semibold text-foreground">Feira de Ciências | Escola Estadual Exemplo | 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organização de apresentação em grupo sobre sustentabilidade e reciclagem.</li>
            <li>Pesquisa de informações, montagem de slides e atendimento aos visitantes da feira.</li>
            <li>Controle de tarefas do grupo e entrega da apresentação dentro do prazo definido.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Apoio em negócio familiar">
          <p className="font-semibold text-foreground">Apoio operacional | Comércio familiar | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes por WhatsApp e presencialmente, com registro de pedidos.</li>
            <li>Organização de produtos por categoria, conferência simples de estoque e anotação de entradas.</li>
            <li>Controle de entregas do dia em lista manual, com aviso ao cliente sobre prazo.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Trabalho voluntário">
          <p className="font-semibold text-foreground">Voluntário | ONG Exemplo | Jan - Jun/2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio na organização de eventos de arrecadação: montagem, recepção e desmontagem.</li>
            <li>Atendimento ao público participante, distribuição de materiais e controle de entrada.</li>
            <li>Colaboração em equipe de 6 voluntários com divisão de tarefas e comunicação por grupo de WhatsApp.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Se o que você fez se encaixa mais como trabalho informal remunerado (babá, entregas, faxina), veja como descrever no guia de <BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">trabalho informal no currículo</BlogInlineLink>.
        </p>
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
        <p>
          Cursos gratuitos de plataformas reconhecidas contam muito para vagas iniciais. Fundação Bradesco, Sebrae, SENAI, SENAC, Google Ateliê Digital e Coursera oferecem certificações que recrutadores reconhecem. Cite nome do curso, instituição, carga horária e ano de conclusão.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que o recrutador busca em candidatos sem experiência
        </h2>
        <p>
          Para vagas de primeiro emprego e Jovem Aprendiz, a Lei 10.097/2000 obriga empresas de médio e grande porte a contratar aprendizes entre 14 e 24 anos. O programa existe para formar, então o recrutador sabe que você não terá experiência prévia. O que ele avalia é:
        </p>
        <BlogChecklist
          items={[
            "Clareza na comunicação escrita (currículo organizado, sem erros grosseiros).",
            "Disponibilidade de horário compatível com a carga do programa (4 a 6 horas/dia).",
            "Curso ou atividade que demonstre interesse pela área da vaga.",
            "Postura e pontualidade demonstrados indiretamente (projetos entregues, participação em eventos).",
            "E-mail profissional e telefone com WhatsApp que realmente funciona.",
          ]}
        />
        <p>
          Repare que nenhum desses critérios exige carteira assinada. O currículo precisa mostrar que você é confiável, organizado e disponível. Números ajudam: duração do curso, quantidade de participantes no projeto, frequência de atividade.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros que eliminam currículo de primeiro emprego
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "E-mail",
              recommended: "joao.silva@gmail.com ou joaosilva.profissional@outlook.com.",
              avoid: "gatinho_fofo2009@, jao.brabo@, email com piada ou apelido.",
            },
            {
              label: "Objetivo",
              recommended: "Jovem Aprendiz Administrativo ou Auxiliar de Atendimento.",
              avoid: "Quero uma chance para mostrar meu potencial e crescer na empresa.",
            },
            {
              label: "Foto",
              recommended: "Não colocar, a menos que a vaga solicite explicitamente.",
              avoid: "Selfie, foto de rede social ou foto com fundo desorganizado.",
            },
            {
              label: "Dados pessoais",
              recommended: "Nome, cidade, telefone, e-mail. Só.",
              avoid: "CPF, RG, nome dos pais, endereço com CEP, estado civil.",
            },
            {
              label: "Tamanho",
              recommended: "1 página. No máximo meia folha em branco se o conteúdo for pouco.",
              avoid: "Esticar com espaçamentos enormes ou inventar conteúdo para preencher.",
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
            "Cursos e atividades têm nome, instituição, carga horária e ano?",
            "As vivências mostram ação concreta (não apenas lista de qualidades)?",
            "O currículo cabe em 1 página?",
            "O arquivo está nomeado como Curriculo_Nome_Sobrenome.pdf?",
            "O PDF tem texto selecionável (não é foto ou print)?",
            "Telefone e WhatsApp foram revisados e estão ativos?",
          ]}
        />
        <p>
          Se você também está buscando estágio em área específica, leia o guia de <BlogInlineLink href="/blog/curriculo-para-estagio-como-fazer">currículo para estágio sem experiência</BlogInlineLink>. Para regras de formatação e ATS, consulte o <BlogInlineLink href="/blog/curriculo-simples-pronto">guia de currículo simples e profissional</BlogInlineLink>.
        </p>
        <p>
          Se quiser testar o currículo contra uma vaga real, use os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>: cole a descrição da vaga de Jovem Aprendiz, envie seu currículo e veja sugestões de melhoria antes de enviar.
        </p>
      </section>
    </div>
  );
}
