import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaEletricistaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que o recrutador precisa entender sobre o eletricista
        </h2>
        <p>
          Um <strong>currículo para eletricista</strong> precisa mostrar rapidamente o tipo de serviço que você executa, onde já trabalhou, quais ferramentas usa, quais cursos possui e que nível de autonomia tem para instalar, testar, diagnosticar ou manter sistemas elétricos. Não basta escrever &ldquo;serviços elétricos gerais&rdquo;.
        </p>
        <p>
          A NR-10 trata de segurança em instalações e serviços com eletricidade em etapas como projeto, construção, montagem, operação e manutenção. No currículo, isso significa traduzir prática em contexto: baixa tensão, quadros, iluminação, comandos, motores, preventiva, corretiva, leitura de diagramas, instrumentos de medição e rotina de segurança.
        </p>
        <p>
          Se você precisa primeiro organizar a base do documento, leia também o guia de <BlogInlineLink href="/blog/como-fazer-curriculo-simples-e-profissional">currículo simples e profissional</BlogInlineLink>. Aqui o foco é a profissão: como transformar serviço prático em informação clara para recrutadores e plataformas, sem depender de jargão de RH.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Predial, industrial e manutenção: diferenças que mudam o currículo
        </h2>
        <p>
          Muitos resultados para <strong>modelo de currículo eletricista</strong> misturam todos os perfis em uma só frase. Isso enfraquece profissionais experientes. Um eletricista predial pode atuar com edifícios, iluminação, tomadas, quadros, cabeamento, alarmes e reparos em construções. O CNAE de instalações elétricas do IBGE inclui instalação, alteração, manutenção e reparo de sistemas elétricos em construções.
        </p>
        <p>
          O eletricista industrial costuma lidar com painéis, máquinas, motores, comandos, sensores, paradas de produção e manutenção preventiva ou corretiva em ambiente fabril. Já o profissional de manutenção pode atuar em condomínio, hospital, loja, escola, indústria, terceirizada ou equipe volante, atendendo chamados, fazendo inspeções e registrando serviços, aproximando-se por vezes das rotinas de <BlogInlineLink href="/blog/curriculo-para-servicos-gerais">serviços gerais</BlogInlineLink> e apoio operacional.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Predial",
              recommended: "Instalações de baixa tensão, quadros, circuitos, iluminação, tomadas, cabeamento, manutenção em edifícios e atendimento a chamados.",
              avoid: "Dizer apenas que faz elétrica geral, sem informar tipo de instalação ou ambiente.",
            },
            {
              label: "Industrial",
              recommended: "Painéis, motores, comandos, máquinas, sensores, testes, preventiva, corretiva e leitura de diagramas em ambiente produtivo.",
              avoid: "Usar experiência industrial como se fosse igual a reparo residencial simples.",
            },
            {
              label: "Manutenção",
              recommended: "Diagnóstico, ordem de serviço, troca de componentes, inspeção, registro, ferramentas de medição e rotina de segurança.",
              avoid: "Listar manutenção sem explicar se era preventiva, corretiva, predial, industrial ou eletroeletrônica.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura e informações essenciais
        </h2>
        <p>
          A estrutura ideal é simples: cabeçalho, objetivo, resumo, experiência, cursos, formação, habilidades e informações adicionais relevantes. Profissionais experientes podem colocar experiência antes da formação. Quem está entrando ou retornando pode aproximar cursos e prática logo depois do resumo.
        </p>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho:</strong> nome, cidade/estado, telefone, e-mail profissional e CNH quando a vaga pedir deslocamento.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> cargo direto, como Eletricista Predial, Eletricista Industrial ou Eletricista de Manutenção.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo:</strong> tipo de ambiente, serviços principais, ferramentas e cursos verdadeiros.</span>,
            <span key="experiencia"><strong className="text-foreground">Experiência:</strong> empresa ou atuação autônoma, período, ambiente, serviços e evidências observáveis.</span>,
            <span key="cursos"><strong className="text-foreground">Cursos e formação:</strong> escolaridade, técnico, NR-10, NR-35, SEP, comandos elétricos ou elétrica predial/industrial quando houver.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> instrumentos, diagramas, quadros, manutenção, instalações, atendimento e registros técnicos.</span>,
          ]}
        />
        <p>
          Evite dados pessoais que não ajudam a contratação, como CPF, RG, endereço completo, estado civil e nome de familiares. O currículo deve parecer de um profissional que sabe explicar o próprio trabalho, não de alguém tentando preencher espaço.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formação, NR-10, NR-35 e cursos
        </h2>
        <p>
          Coloque <strong>NR-10 no currículo</strong> somente se você fez o curso. Use a seção &ldquo;Cursos e certificações&rdquo; com nome do curso, instituição e ano. Se houver reciclagem, informe o ano mais recente. A NR-35 deve aparecer quando a vaga envolver trabalho em altura ou quando sua experiência realmente teve esse contexto.
        </p>
        <p>
          Nem toda vaga pede a mesma formação. Algumas exigem ensino médio e cursos específicos; outras pedem técnico em eletrotécnica, comandos elétricos, manutenção industrial ou leitura de diagramas. Se você tem vários cursos, priorize os que conversam com a vaga em vez de listar tudo sem ordem.
        </p>
        <BlogExampleBox title="Como organizar formação e cursos">
          <p className="font-semibold text-foreground">Formação</p>
          <p>Técnico em [curso técnico] | [instituição] | [ano de conclusão ou previsão]</p>
          <p className="font-semibold text-foreground">Cursos complementares</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>NR-10 - Segurança em instalações e serviços com eletricidade | [instituição] | [ano]</li>
            <li>NR-35 - Trabalho em altura | [instituição] | [ano]</li>
            <li>[curso relacionado à vaga] | [instituição] | [ano]</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Objetivo e resumo profissional
        </h2>
        <p>
          O <strong>objetivo profissional eletricista</strong> deve informar a vaga desejada sem rodeio. Frases como &ldquo;busco uma oportunidade para crescer&rdquo; não dizem se você quer trabalhar em predial, indústria, manutenção, obra, condomínio ou terceirizada.
        </p>
        <p>
          O resumo deve funcionar como uma conversa técnica curta: onde você trabalhou, que tipo de serviço domina, quais ferramentas conhece e quais cursos possui. Não use o resumo para falar de idade, pretensão salarial, dificuldades pessoais ou uma lista de adjetivos.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Objetivo",
              recommended: "Eletricista de Manutenção Predial.",
              avoid: "Busco oportunidade para mostrar meu potencial e crescer junto com a empresa.",
            },
            {
              label: "Resumo",
              recommended: "Experiência em manutenção elétrica predial, atendimento a chamados, troca de componentes, quadros de distribuição e testes com multímetro. Curso NR-10 concluído em [ano].",
              avoid: "Profissional responsável, dedicado, pontual, esforçado e pronto para novos desafios.",
            },
            {
              label: "Cursos",
              recommended: "NR-10, NR-35 e comandos elétricos com instituição e ano.",
              avoid: "Conhecimento em normas sem dizer curso, aplicação ou período.",
            },
          ]}
        />
        <BlogExampleBox title="Resumo ruim e versão melhor com os mesmos fatos">
          <p className="font-semibold text-foreground">Ruim e genérico:</p>
          <p><em>Eletricista responsável, proativo e dedicado, com experiência na área elétrica, facilidade para trabalhar em equipe e vontade de crescer profissionalmente.</em></p>
          <p className="font-semibold text-foreground">Melhor, usando os mesmos fatos disponíveis:</p>
          <p><em>Eletricista com experiência prática em serviços elétricos e atuação em equipe, buscando vaga na área elétrica. Perfil responsável no cumprimento de rotinas, organização de ferramentas e execução de atividades conforme orientação técnica e normas de segurança.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelos para experiente, iniciante ou retorno
        </h2>
        <p>
          Para quem já tem prática, o currículo deve destacar autonomia, ambiente de atuação e serviços executados. Para quem está entrando, retornando ou formalizando experiência informal, o melhor caminho é separar formação, cursos, prática supervisionada, trabalhos pontuais e disponibilidade.
        </p>
        <BlogExampleBox title="Modelo para profissional experiente">
          <p className="font-semibold text-foreground">Resumo profissional</p>
          <p>
            Eletricista com experiência em [tipo de instalação], manutenção [preventiva/corretiva] e atendimento em [ambiente de trabalho]. Vivência com [equipamento utilizado], leitura de [diagrama/projeto/ordem de serviço] e aplicação de rotinas de segurança. Curso NR-10 concluído em [ano].
          </p>
          <p className="font-semibold text-foreground">Experiência profissional</p>
          <p>Empresa ou cliente | Eletricista | [mês/ano] - [mês/ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Realização de manutenção elétrica em [tipo de instalação], com inspeção, teste e substituição de componentes conforme ordem de serviço.</li>
            <li>Uso de [equipamento utilizado] para diagnóstico de falhas em [ambiente de trabalho].</li>
            <li>Apoio à organização de materiais, ferramentas e registros técnicos relacionados aos serviços executados.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Resumo para entrada ou retorno">
          <p>
            Profissional com formação em [curso de elétrica/eletrotécnica] e prática em apoio a serviços de [tipo de instalação]. Conhecimento em ferramentas manuais, organização de materiais, leitura básica de orientações técnicas e rotinas de segurança. Busco oportunidade como eletricista auxiliar ou eletricista júnior em [ambiente de trabalho].
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como descrever experiências profissionais
        </h2>
        <p>
          A fórmula mais segura é: ação + processo ou ferramenta + contexto + evidência real. Evidência não precisa ser número. Pode ser tipo de instalação, ferramenta usada, rotina cumprida, documento preenchido, chamado atendido, componente substituído ou ambiente onde o serviço aconteceu.
        </p>
        <BlogExampleBox title="Três exemplos no formato certo">
          <ul className="list-disc space-y-3 pl-6">
            <li>
              <strong className="text-foreground">Predial:</strong> Realizei inspeção e manutenção em quadros de distribuição, tomadas e circuitos de iluminação em [ambiente de trabalho], registrando pendências conforme ordem de serviço.
            </li>
            <li>
              <strong className="text-foreground">Industrial/manutenção:</strong> Apoiei diagnóstico de falhas em [equipamento utilizado], utilizando multímetro e leitura de diagrama elétrico em [ambiente de trabalho].
            </li>
            <li>
              <strong className="text-foreground">Autônomo:</strong> Executei instalação e reparo em [tipo de instalação] para clientes residenciais e pequenos comércios, com orçamento prévio, compra de materiais indicados e teste final do serviço.
            </li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Antes e depois: transforme tarefa solta em evidência
        </h2>
        <p>
          A maioria dos currículos fracos de eletricista não está errada; ela só está incompleta. &ldquo;Fazia manutenção elétrica&rdquo; pode ser verdade, mas não mostra ferramenta, ambiente, tipo de manutenção nem responsabilidade. O ajuste é acrescentar contexto sem inventar grandeza.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Manutenção predial",
              recommended: "Atendi chamados de manutenção elétrica predial em [ambiente de trabalho], realizando testes com [equipamento utilizado], troca de componentes e registro das pendências encontradas.",
              avoid: "Fazia manutenção elétrica geral.",
            },
            {
              label: "Instalação",
              recommended: "Executei instalação de pontos elétricos em [tipo de instalação], com passagem de cabos, organização de eletrodutos e teste final conforme orientação técnica.",
              avoid: "Instalação de tomadas e lâmpadas.",
            },
            {
              label: "Diagnóstico",
              recommended: "Apoiei a identificação de falhas em circuitos de [ambiente de trabalho], usando multímetro e inspeção visual para orientar a substituição de componentes.",
              avoid: "Conserto de problemas elétricos.",
            },
          ]}
        />
        <p>
          A versão melhor não promete economia, velocidade ou perfeição. Ela apenas explica melhor o serviço. Não coloque quantidade de clientes, redução de custos, tempo de parada ou produtividade se você não consegue comprovar o dado.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Trabalho autônomo, obras e terceirizadas
        </h2>
        <p>
          Experiência informal pode entrar no currículo quando é relevante e verdadeira. Use um título claro, como &ldquo;Eletricista autônomo&rdquo;, &ldquo;Serviços elétricos residenciais&rdquo; ou &ldquo;Apoio em instalações elétricas&rdquo;. Informe período aproximado, tipos de serviço e ambientes atendidos.
        </p>
        <BlogExampleBox title="Exemplo de experiência autônoma">
          <p className="font-semibold text-foreground">Eletricista autônomo | [cidade/UF] | [ano] - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a serviços de instalação, troca e manutenção em [tipo de instalação].</li>
            <li>Identificação de falhas com [equipamento utilizado] e orientação ao cliente sobre materiais necessários.</li>
            <li>Execução de testes após o serviço e organização do local de trabalho ao finalizar cada atendimento.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Exemplo para terceirizada ou contratos por obra">
          <p className="font-semibold text-foreground">Empresa Terceirizada | Eletricista de manutenção | [mês/ano] - [mês/ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a contratos de manutenção em [ambiente de trabalho], seguindo ordens de serviço e procedimentos internos.</li>
            <li>Execução de inspeções, testes e reparos em [tipo de instalação], com uso de [equipamento utilizado].</li>
            <li>Comunicação de pendências técnicas ao supervisor ou responsável pelo local após cada atendimento.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Habilidades técnicas observáveis
        </h2>
        <p>
          A busca por <strong>habilidades eletricista currículo</strong> costuma trazer listas grandes, mas o melhor é escolher habilidades que você consegue demonstrar em serviço, ferramenta, rotina, documentação ou ambiente. Habilidade técnica boa é aquela que uma pessoa consegue verificar em uma conversa ou teste prático.
        </p>
        <BlogChecklist
          items={[
            "Instalação e manutenção de circuitos elétricos de baixa tensão.",
            "Montagem, organização ou manutenção de quadros de distribuição.",
            "Leitura de diagramas, projetos, ordens de serviço ou esquemas elétricos.",
            "Uso de multímetro, alicate amperímetro, ferramentas isoladas e instrumentos de teste.",
            "Manutenção preventiva e corretiva em equipamentos, comandos, motores ou sistemas prediais.",
            "Identificação de falhas, substituição de componentes e teste após reparo.",
            "Organização de materiais, EPIs, isolamento de área e cumprimento de rotinas de segurança.",
            "Atendimento a chamados internos, clientes, síndicos, supervisores ou equipes de manutenção.",
          ]}
        />
        <p>
          Habilidades comportamentais também podem entrar quando aparecem com contexto. Em vez de &ldquo;boa comunicação&rdquo;, cite atendimento a chamados ou orientação a clientes sobre materiais. Em vez de &ldquo;organizado&rdquo;, cite controle de ferramentas, registro de ordens de serviço ou conferência de materiais.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como adaptar o currículo à vaga
        </h2>
        <p>
          Adaptar não é copiar o anúncio inteiro. Leia a vaga em três camadas: requisitos obrigatórios, responsabilidades e ambiente. Depois, aproxime os termos do currículo apenas quando eles corresponderem à sua experiência real.
        </p>
        <BlogExampleBox title="Exemplo de adaptação sem copiar a vaga">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p><em>Eletricista de manutenção predial com NR-10, atendimento a chamados, quadros de distribuição e iluminação.</em></p>
          <p className="font-semibold text-foreground">Currículo pode dizer, se for verdadeiro:</p>
          <p><em>Atuei em manutenção predial com atendimento a chamados, inspeção de quadros de distribuição, reparos em circuitos de iluminação e testes com [equipamento utilizado]. Curso NR-10 concluído em [ano].</em></p>
        </BlogExampleBox>
        <BlogChecklist
          items={[
            "A vaga pede predial, industrial, manutenção, obra ou atendimento externo?",
            "Quais cursos aparecem como obrigatórios: NR-10, NR-35, SEP ou técnico em eletrotécnica?",
            "Quais ferramentas ou processos aparecem: multímetro, quadros, comandos, motores, diagramas ou ordem de serviço?",
            "Meu resumo cita o mesmo ambiente da vaga quando isso é verdadeiro?",
            "Minhas experiências mostram pelo menos um exemplo compatível de instalação, diagnóstico ou manutenção?",
            "Removi detalhes antigos que não ajudam nessa vaga específica?",
          ]}
        />
        <p>
          Se quiser comparar seu currículo com uma vaga específica, você pode usar o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink> para revisar a aderência sem cadastro. Para entender a parte de leitura por plataformas, veja o guia de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros frequentes no currículo de eletricista
        </h2>
        <BlogChecklist
          items={[
            "Usar um objetivo genérico que não informa cargo nem ambiente de atuação.",
            "Colocar cursos ou certificações sem ter concluído.",
            "Misturar predial, industrial, automação e manutenção sem explicar onde trabalhou.",
            "Listar adjetivos como proativo, dedicado e esforçado no lugar de serviços reais.",
            "Inventar números de clientes, economia, produtividade ou falhas corrigidas.",
            "Enviar currículo escaneado, em imagem ou com texto difícil de selecionar.",
            "Incluir CPF, RG, endereço completo, estado civil ou informações pessoais desnecessárias.",
            "Esquecer telefone atualizado, cidade, disponibilidade ou CNH quando a vaga pede deslocamento.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formato do arquivo e informações adicionais
        </h2>
        <p>
          Para envio direto por e-mail, WhatsApp ou formulário simples, PDF com texto selecionável costuma preservar melhor a aparência. Em plataformas que importam dados automaticamente ou pedem edição, DOCX também pode ser útil. Evite imagem, print ou PDF escaneado.
        </p>
        <p>
          Algumas informações adicionais fazem sentido para eletricistas: CNH para atendimento externo, disponibilidade para escala ou plantão, e região de atendimento para autônomos ou equipes volantes. Seja econômico e inclua apenas o que ajuda a vaga.
        </p>
        <BlogExampleBox title="Exemplo de seção adicional">
          <ul className="list-disc space-y-1 pl-6">
            <li>CNH categoria [categoria], quando relevante para a vaga.</li>
            <li>Disponibilidade para [turno/escala/deslocamento], se verdadeiro.</li>
            <li>Atendimento em [cidade/região], quando atuar como autônomo ou volante.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de enviar
        </h2>
        <p>
          Antes de mandar o currículo, faça uma revisão simples em voz alta. Se uma frase parece bonita, mas você não consegue explicar o serviço em detalhes, reescreva. Se uma habilidade está na lista, mas nunca apareceu em trabalho, curso ou prática, retire ou classifique com mais cuidado.
        </p>
        <BlogChecklist
          items={[
            "O objetivo informa exatamente a vaga desejada?",
            "O resumo mostra tipo de serviço, ambiente, ferramenta e curso relevante?",
            "As experiências têm período, contexto e atividades explicáveis?",
            "O trabalho autônomo está identificado com clareza?",
            "Cursos e certificações aparecem com instituição e ano?",
            "As habilidades escolhidas aparecem na vaga ou ajudam a provar experiência?",
            "Não há dados pessoais desnecessários, frases vagas ou números sem comprovação?",
            "O arquivo final está com texto selecionável e nome profissional?",
          ]}
        />
      </section>
    </div>
  );
}
