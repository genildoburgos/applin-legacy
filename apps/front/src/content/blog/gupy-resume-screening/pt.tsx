import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoPassarNaGupyDicasCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que significa &ldquo;passar na Gupy&rdquo; de verdade?
        </h2>
        <p>
          &ldquo;Passar na Gupy&rdquo; não significa burlar um robô. Significa ter um perfil e um currículo suficientemente claros para que a plataforma entenda sua aderência à vaga e para que a pessoa recrutadora encontre rapidamente as informações relevantes.
        </p>
        <p>
          A própria Gupy descreve sua ordenação como uma forma de organizar perfis por compatibilidade, considerando experiências, habilidades, critérios da empresa e informações preenchidas na plataforma. Ela também afirma que a ordenação não elimina automaticamente candidatos: ela ajuda recrutadores a visualizar perfis mais aderentes primeiro.
        </p>
        <p>
          Por isso, este guia troca a promessa rasa de &ldquo;hackear a Gupy&rdquo; por um método mais sólido: preencher melhor o perfil, escrever experiências com contexto, usar o mesmo idioma da vaga, revisar a importação do arquivo e alinhar palavras-chave verdadeiras.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que a Gupy tende a analisar no perfil
        </h2>
        <p>
          A Gupy informa que seus agentes de IA analisam principalmente informações de experiência e habilidades dentro do perfil. Isso muda a estratégia: não adianta anexar um currículo bonito e deixar os campos da plataforma vazios ou genéricos.
        </p>
        <BlogChecklist
          items={[
            <span key="experiencias"><strong className="text-foreground">Experiências:</strong> descreva funções, ferramentas, atividades e resultados com clareza.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> preencha competências aderentes ao cargo, sem listar ferramentas que você não sabe defender.</span>,
            <span key="idioma"><strong className="text-foreground">Idioma da vaga:</strong> se a vaga está em português, mantenha currículo e perfil em português; se está em inglês, adapte o conteúdo.</span>,
            <span key="requisitos"><strong className="text-foreground">Requisitos obrigatórios:</strong> responda com precisão, porque eles podem ser usados pela empresa no fluxo seletivo.</span>,
            <span key="testes"><strong className="text-foreground">Testes:</strong> realize avaliações com atenção; elas fazem parte do processo quando a empresa decide usá-las.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Arquivo: PDF, DOCX ou currículo manual?
        </h2>
        <p>
          Para a Gupy, o arquivo não substitui o cadastro. A plataforma permite importar informações, mas você precisa revisar os campos depois. Nas boas práticas oficiais, a Gupy recomenda documentos simples, sem imagem, em uma coluna, com blocos claros e datas no formato mês/ano. Ela também informa que DOC/DOCX costuma ser lido com mais facilidade em alguns fluxos de importação.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Melhor cenário",
              recommended: "Preencher o perfil completo e revisar todos os campos importados.",
              avoid: "Apenas anexar arquivo e assumir que a plataforma entendeu tudo corretamente.",
            },
            {
              label: "Layout",
              recommended: "Uma coluna, títulos claros, sem imagens ou fotos.",
              avoid: "Canva com colunas, blocos soltos, ícones e texto em imagem.",
            },
            {
              label: "Formato",
              recommended: "DOC/DOCX simples quando a importação for prioridade; PDF simples quando a vaga solicitar arquivo final.",
              avoid: "PDF escaneado, imagem, arquivo protegido ou layout difícil de converter.",
            },
            {
              label: "Datas",
              recommended: "Mês/ano ao lado da experiência, como Jan/2024 - Atual.",
              avoid: "Datas espalhadas no resumo da experiência, criando confusão na importação.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como usar palavras-chave sem parecer manipulação
        </h2>
        <p>
          A palavra-chave precisa provar competência. Se a vaga exige <em>Salesforce</em>, <em>atendimento via chat</em> e <em>indicadores de satisfação</em>, o currículo deve mostrar onde você usou esses elementos. Repetir uma lista solta no final do documento é fraco para o recrutador e pouco confiável para qualquer sistema inteligente.
        </p>
        <BlogExampleBox title="Exemplo de experiência otimizada para Gupy">
          <p className="font-semibold text-foreground">Antes:</p>
          <p><em>Atendimento ao cliente e suporte em demandas gerais.</em></p>
          <p className="font-semibold text-foreground">Depois:</p>
          <p><em>Atendimento a clientes por chat e e-mail via Salesforce, registrando solicitações, acompanhando SLA e apoiando a análise de indicadores de satisfação da área.</em></p>
        </BlogExampleBox>
        <p>
          Esse método também vale para outros ATS. Para entender a base, leia <BlogInlineLink href="/blog/curriculo-ats-o-que-e">o que é currículo ATS</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Passo a passo para aumentar aderência na Gupy
        </h2>
        <BlogChecklist
          items={[
            "Leia a vaga e destaque requisitos obrigatórios, desejáveis, ferramentas e responsabilidades repetidas.",
            "Atualize o objetivo e o resumo do currículo para refletir o cargo-alvo.",
            "Reescreva experiências usando as ferramentas e atividades da vaga que você realmente domina.",
            "Preencha o perfil Gupy com os mesmos termos do currículo, especialmente experiências e habilidades.",
            "Use uma linguagem objetiva, sem exagerar adjetivos como proativo, dinâmico e comunicativo sem evidência.",
            "Depois de importar o arquivo, revise campos, datas, cargos e descrição das experiências.",
            "Responda perguntas eliminatórias com honestidade; requisito obrigatório não deve ser contornado.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros que reduzem sua aderência
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Perfil incompleto",
              recommended: "Preencher habilidades, experiências, formação e dados de contato.",
              avoid: "Deixar tudo para o arquivo anexado.",
            },
            {
              label: "Texto genérico",
              recommended: "Descrever atividades com ferramentas, processo e resultado.",
              avoid: "Responsável por demandas administrativas em geral.",
            },
            {
              label: "Idioma",
              recommended: "Usar o mesmo idioma predominante da vaga.",
              avoid: "Currículo em inglês para vaga em português sem necessidade.",
            },
            {
              label: "Formatação",
              recommended: "Arquivo simples, legível, sem imagem e com títulos padrão.",
              avoid: "Design visual que dificulta extração dos dados.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist específico antes de se candidatar na Gupy
        </h2>
        <BlogChecklist
          items={[
            "Meu perfil está completo dentro da plataforma?",
            "As 10 a 15 palavras mais importantes da vaga aparecem no contexto das minhas experiências?",
            "O arquivo tem coluna única e não depende de imagem para transmitir informação?",
            "As datas das experiências estão consistentes no arquivo e no cadastro?",
            "Eu revisei a importação depois de subir o currículo?",
            "Respondi testes e perguntas com atenção, sem deixar etapas pendentes?",
          ]}
        />
        <p>
          Se quiser uma página comercial focada nesse cenário, a Applin mantém o guia de <BlogInlineLink href="/curriculo-ats-gupy">currículo ATS para Gupy</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
