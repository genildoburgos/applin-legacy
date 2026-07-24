import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaEletricistaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que o recrutador precisa entender sobre o eletricista
        </h2>
        <p>
          Um <strong>currículo para eletricista</strong> não deve ser apenas uma lista de empresas e cursos. Ele precisa responder rapidamente: que tipo de serviço você faz, em quais ambientes já trabalhou, quais ferramentas domina, quais normas conhece e que nível de autonomia tem para instalar, testar, diagnosticar ou manter sistemas elétricos.
        </p>
        <p>
          A própria NR-10 trata de segurança em instalações e serviços com eletricidade nas etapas de projeto, construção, montagem, operação e manutenção. Por isso, quando a vaga fala em eletricista predial, industrial ou de manutenção, o currículo deve mostrar contexto: baixa tensão, quadros, iluminação, comandos, motores, preventiva, corretiva, leitura de diagramas, instrumentos de medição e rotinas de segurança.
        </p>
        <p>
          Se você precisa primeiro organizar a base do documento, leia também o guia de <BlogInlineLink href="/blog/como-fazer-curriculo-simples-e-profissional">currículo simples e profissional</BlogInlineLink>. Este artigo entra no detalhe da profissão.
        </p>
        <p>
          A pesquisa por <strong>modelo de currículo eletricista</strong> mostra muitos exemplos prontos, mas o melhor modelo é aquele que separa serviço, ambiente e prova. Uma frase como &ldquo;manutenção elétrica&rdquo; pode servir para muita gente; uma frase com quadros, circuitos, testes, chamados e local de atuação mostra a sua experiência.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Predial, industrial e manutenção: não trate tudo como igual
        </h2>
        <p>
          Muitos modelos de currículo de eletricista colocam tudo dentro de uma mesma frase. Isso enfraquece quem tem experiência prática. Um eletricista predial pode ter vivência com instalações em edifícios, iluminação, tomadas, quadros, cabeamento, automação predial, alarmes e reparos em construções. O CNAE de instalações elétricas do IBGE, por exemplo, inclui instalação, alteração, manutenção e reparo de sistemas elétricos em construções.
        </p>
        <p>
          O eletricista industrial costuma lidar com outro tipo de leitura: painéis, máquinas, motores, comandos, paradas de produção, instrumentos, sensores, manutenção preventiva e corretiva em ambiente fabril. Já o profissional de manutenção pode atuar em condomínio, hospital, loja, indústria, escola, empresa terceirizada ou equipe volante, resolvendo chamados, fazendo inspeções e registrando serviços.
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
          Informações que não podem faltar
        </h2>
        <p>
          A estrutura não precisa ser complicada. O que faz diferença é a precisão. Se a vaga pede eletricista de manutenção predial, o recrutador procura sinais de que você já lidou com chamados, circuitos, painéis, iluminação, instalações em edifícios, segurança e atendimento interno. Se a vaga pede eletricista industrial, ele procura máquinas, comandos, motores, leitura técnica e rotina de manutenção.
        </p>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho:</strong> nome, cidade/estado, telefone, e-mail profissional e CNH quando a vaga pedir deslocamento.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> cargo direto, como Eletricista Predial, Eletricista Industrial ou Eletricista de Manutenção.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo:</strong> anos ou nível de experiência, tipo de ambiente, serviços principais e cursos verdadeiros.</span>,
            <span key="experiencia"><strong className="text-foreground">Experiência:</strong> empresa ou atuação autônoma, período, ambiente, serviços, ferramentas e evidências observáveis.</span>,
            <span key="cursos"><strong className="text-foreground">Cursos:</strong> NR-10, NR-35, SEP, comandos elétricos, eletrotécnica, elétrica predial ou industrial, se você realmente concluiu.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> instrumentos, leitura de diagramas, quadros, manutenção, instalações, atendimento e registros técnicos.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como mencionar NR-10, NR-35 e outros cursos
        </h2>
        <p>
          Coloque <strong>NR-10 no currículo</strong> somente se você fez o curso. A forma mais simples é criar a seção &ldquo;Cursos e certificações&rdquo; com nome do curso, instituição e ano. Se houver reciclagem, informe o ano mais recente. Não escreva &ldquo;tenho NR-10&rdquo; se você apenas trabalhou perto de eletricidade sem capacitação formal.
        </p>
        <p>
          A NR-35 deve aparecer quando a vaga envolver trabalho em altura ou quando sua experiência realmente incluiu atividades acima de 2 metros com risco de queda. Ela não substitui NR-10. São assuntos diferentes: NR-10 está ligada a instalações e serviços com eletricidade; NR-35 trata de requisitos e medidas de prevenção para trabalho em altura.
        </p>
        <BlogExampleBox title="Formato simples para cursos">
          <p><strong className="text-foreground">Cursos e certificações</strong></p>
          <ul className="list-disc space-y-1 pl-6">
            <li>NR-10 - Segurança em instalações e serviços com eletricidade | [instituição] | [ano]</li>
            <li>NR-35 - Trabalho em altura | [instituição] | [ano]</li>
            <li>Comandos elétricos / Elétrica predial / Elétrica industrial | [instituição] | [ano]</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formação, cursos técnicos e exigências da vaga
        </h2>
        <p>
          Nem toda vaga de eletricista exige a mesma formação. Algumas pedem ensino médio e cursos específicos. Outras pedem técnico em eletrotécnica, experiência em manutenção industrial, comandos elétricos ou vivência com leitura de diagramas. O currículo deve acompanhar a vaga, sem transformar um curso curto em formação técnica que você não concluiu.
        </p>
        <p>
          Na seção de formação, informe escolaridade, curso técnico ou qualificação profissional. Na seção de cursos, coloque capacitações menores e treinamentos de segurança. Se você tem vários cursos, priorize os que conversam com a vaga: elétrica predial para vaga em edifícios, comandos para ambiente industrial, NR-35 para trabalho em altura, SEP quando a vaga realmente mencionar sistema elétrico de potência.
        </p>
        <BlogExampleBox title="Como organizar formação e cursos">
          <p className="font-semibold text-foreground">Formação</p>
          <p>Técnico em [curso técnico] | [instituição] | [ano de conclusão ou previsão]</p>
          <p className="font-semibold text-foreground">Cursos complementares</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>NR-10 | [instituição] | [ano]</li>
            <li>[curso relacionado à vaga] | [instituição] | [ano]</li>
            <li>[ferramenta, comando ou instalação específica] | [instituição] | [ano]</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever objetivo e resumo profissional
        </h2>
        <p>
          O <strong>objetivo profissional eletricista</strong> deve ser direto. Evite frases como &ldquo;busco uma oportunidade para crescer&rdquo;. Elas não dizem se você quer trabalhar em predial, indústria, manutenção, obra, condomínio ou terceirizada. Use o nome do cargo ou área pretendida.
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
              avoid: "Conhecimento em normas sem dizer curso, aplicação ou validade.",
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
          O que deixar fora do resumo
        </h2>
        <p>
          O resumo não precisa contar toda a carreira. Também não é o lugar para explicar dificuldades pessoais, idade, pretensão salarial, estado civil ou frases motivacionais. Para um eletricista experiente, o melhor resumo parece uma conversa técnica curta: onde trabalhou, que tipo de serviço domina, que cursos tem e qual ambiente conhece.
        </p>
        <p>
          Se você tem 40, 50 ou 60 anos e muita prática, não transforme a idade em justificativa. Mostre maturidade pelo conteúdo: autonomia, cuidado com segurança, organização de material, leitura de ordem de serviço, atendimento a cliente, respeito a procedimento e capacidade de explicar o que foi feito. Isso é mais forte do que escrever &ldquo;sou experiente&rdquo; sem detalhe.
        </p>
        <BlogExampleBox title="Resumo com experiência prática, sem exagero">
          <p>
            Eletricista com atuação em manutenção predial e serviços corretivos em [ambiente de trabalho]. Experiência com quadros, circuitos de iluminação, tomadas, identificação de falhas e testes com [equipamento utilizado]. Curso NR-10 concluído em [ano] e rotina de trabalho com organização de ferramentas, isolamento de área e registro de chamados.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo de currículo eletricista para profissional experiente
        </h2>
        <BlogExampleBox title="Estrutura editável para quem já tem prática">
          <p className="font-semibold text-foreground">Seu Nome Sobrenome</p>
          <p>Cidade, Estado | telefone | e-mail profissional | CNH [categoria, se relevante]</p>
          <p className="font-semibold text-foreground">Objetivo</p>
          <p>Eletricista [predial/industrial/de manutenção].</p>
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
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo para quem está entrando ou retornando
        </h2>
        <p>
          Quem está entrando, voltando ao mercado ou formalizando experiência informal não precisa fingir uma trajetória maior. O currículo deve separar formação, cursos, prática supervisionada, trabalhos pontuais e disponibilidade. Se você fez serviços com parentes, em pequenos comércios, obras ou como ajudante, descreva como vivência prática, sem transformar em cargo registrado.
        </p>
        <BlogExampleBox title="Resumo para entrada ou retorno">
          <p>
            Profissional com formação em [curso de elétrica/eletrotécnica] e prática em apoio a serviços de [tipo de instalação]. Conhecimento em ferramentas manuais, organização de materiais, leitura básica de orientações técnicas e rotinas de segurança. Busco oportunidade como eletricista auxiliar ou eletricista júnior em [ambiente de trabalho].
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como descrever experiências sem inventar resultado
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
        <p>
          Esses exemplos usam campos editáveis porque cada profissional precisa substituir pelos fatos próprios. Não coloque redução de custo, quantidade de clientes, tempo de parada ou produtividade se você não tem como explicar de onde veio o dado.
        </p>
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
          Note que a versão melhor não promete economia, velocidade ou perfeição. Ela apenas explica melhor o serviço. Esse é o tipo de redação que ajuda recrutadores e plataformas a entenderem sua experiência sem transformar o currículo em texto artificial.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Trabalho autônomo, bicos e experiência sem carteira assinada
        </h2>
        <p>
          Experiência informal pode entrar no currículo quando é relevante e verdadeira. O cuidado é não esconder que foi autônoma nem inflar o cargo. Use um título claro, como &ldquo;Eletricista autônomo&rdquo;, &ldquo;Serviços elétricos residenciais&rdquo; ou &ldquo;Apoio em instalações elétricas&rdquo;. Informe período aproximado e tipos de serviço.
        </p>
        <BlogExampleBox title="Exemplo de experiência autônoma">
          <p className="font-semibold text-foreground">Eletricista autônomo | [cidade/UF] | [ano] - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a serviços de instalação, troca e manutenção em [tipo de instalação].</li>
            <li>Identificação de falhas com [equipamento utilizado] e orientação ao cliente sobre materiais necessários.</li>
            <li>Execução de testes após o serviço e organização do local de trabalho ao finalizar cada atendimento.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como apresentar períodos longos, obras e terceirizadas
        </h2>
        <p>
          Eletricistas muitas vezes passam por obras, contratos temporários, terceirizadas, condomínios e serviços avulsos. Isso não precisa virar um currículo confuso. Agrupe experiências parecidas quando fizer sentido, mas preserve a honestidade sobre vínculo e período. Se você trabalhou por empresas terceirizadas em vários clientes, cite a empresa contratante e descreva os tipos de ambiente atendidos.
        </p>
        <BlogExampleBox title="Exemplo para terceirizada ou contratos por obra">
          <p className="font-semibold text-foreground">Empresa Terceirizada | Eletricista de manutenção | [mês/ano] - [mês/ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a contratos de manutenção em [ambiente de trabalho], seguindo ordens de serviço e procedimentos internos.</li>
            <li>Execução de inspeções, testes e reparos em [tipo de instalação], com uso de [equipamento utilizado].</li>
            <li>Comunicação de pendências técnicas ao supervisor ou responsável pelo local após cada atendimento.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Se houve intervalo entre empregos, não tente esconder com datas falsas. Informe experiências autônomas, cursos realizados, disponibilidade e tipos de serviço que continuou executando. O importante é manter coerência para que você consiga explicar o histórico em entrevista.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Habilidades técnicas observáveis
        </h2>
        <p>
          A busca por <strong>habilidades eletricista currículo</strong> costuma trazer listas grandes, mas o melhor é escolher habilidades que você realmente consegue demonstrar. Competência observável é aquela que aparece em serviço, ferramenta, rotina, documentação ou ambiente.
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
          Habilidades comportamentais também podem entrar, mas precisam aparecer com contexto. Em vez de &ldquo;boa comunicação&rdquo;, prefira algo como atendimento a chamados internos, orientação a clientes sobre materiais necessários ou alinhamento com equipe de manutenção. Em vez de &ldquo;organizado&rdquo;, cite controle de ferramentas, registro de ordens de serviço ou conferência de materiais antes da execução.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como adaptar o currículo a uma vaga real
        </h2>
        <p>
          Adaptar não é copiar o anúncio inteiro. É comparar a vaga com sua experiência e aproximar os termos quando eles forem verdadeiros. Se a vaga pede manutenção preventiva, NR-10, comandos elétricos e leitura de diagramas, procure no seu histórico onde esses pontos aparecem de verdade.
        </p>
        <BlogChecklist
          items={[
            "A vaga pede predial, industrial, manutenção, obra ou atendimento externo?",
            "Quais cursos aparecem como obrigatórios: NR-10, NR-35, SEP, técnico em eletrotécnica?",
            "Quais ferramentas ou processos aparecem: multímetro, quadros, comandos, motores, diagramas, ordem de serviço?",
            "Meu resumo cita o mesmo ambiente da vaga quando isso é verdadeiro?",
            "Minhas experiências mostram pelo menos um exemplo de instalação, diagnóstico ou manutenção compatível?",
            "Removi detalhes antigos que não ajudam nessa vaga específica?",
          ]}
        />
        <p>
          Se quiser comparar seu currículo com uma vaga específica, você pode usar o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink> para revisar a aderência sem cadastro. Para entender a parte de leitura por plataformas, veja o guia de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como ler a vaga sem cair em exagero
        </h2>
        <p>
          Leia a vaga em três camadas. Primeiro, veja os requisitos obrigatórios: curso, NR-10, disponibilidade, CNH, experiência mínima, turno, cidade e tipo de contrato. Segundo, veja as responsabilidades: instalação, manutenção, preventiva, corretiva, quadro, comando, motor, iluminação, atendimento ou obra. Terceiro, veja o ambiente: condomínio, indústria, hospital, comércio, terceirizada, construção civil ou cliente externo.
        </p>
        <p>
          Depois disso, ajuste apenas o que corresponde à sua trajetória. Se a vaga diz &ldquo;manutenção preventiva e corretiva&rdquo; e você fazia só reparos pontuais, escreva reparos pontuais. Se você já seguia rotina de preventiva, cite como ela aparecia: inspeção, teste, substituição programada, registro ou checklist. O currículo fica mais forte quando uma pessoa consegue imaginar seu trabalho real.
        </p>
        <BlogExampleBox title="Exemplo de adaptação sem copiar a vaga">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p><em>Eletricista de manutenção predial com NR-10, atendimento a chamados, quadros de distribuição e iluminação.</em></p>
          <p className="font-semibold text-foreground">Currículo pode dizer, se for verdadeiro:</p>
          <p><em>Atuei em manutenção predial com atendimento a chamados, inspeção de quadros de distribuição, reparos em circuitos de iluminação e testes com [equipamento utilizado]. Curso NR-10 concluído em [ano].</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Mini-checklist para comparar currículo e vaga
        </h2>
        <p>
          Antes de enviar, faça uma leitura simples. Abra a vaga de um lado e o currículo do outro. Marque apenas o que for verdadeiro. Se a vaga pede algo que você não tem, não force. Uma ausência honesta é melhor do que uma informação inventada que pode cair na entrevista ou no teste prático.
        </p>
        <BlogChecklist
          items={[
            "O cargo do meu objetivo usa a mesma família da vaga: predial, industrial, manutenção, auxiliar ou técnico?",
            "A NR-10 aparece com instituição e ano, se a vaga exige e se eu realmente concluí?",
            "A NR-35 aparece apenas se a vaga envolve altura ou se minha experiência teve esse contexto?",
            "As ferramentas citadas na vaga aparecem em experiências reais, não só em uma lista solta?",
            "As experiências mais recentes têm ação, ferramenta ou processo, ambiente e evidência explicável?",
            "O arquivo está em PDF selecionável ou DOCX, conforme a plataforma pede?",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros frequentes no currículo de eletricista
        </h2>
        <BlogChecklist
          items={[
            "Usar um objetivo genérico que não informa cargo nem ambiente de atuação.",
            "Colocar NR-10, NR-35 ou SEP sem ter feito o curso.",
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
          PDF, Word e formatação para plataformas
        </h2>
        <p>
          Para envio direto por e-mail, WhatsApp ou formulário simples, um PDF com texto selecionável costuma preservar melhor a aparência. Para plataformas que importam dados automaticamente ou pedem edição, o DOCX pode ser aceito com mais facilidade. O ponto principal é não enviar imagem, print ou PDF escaneado, porque o texto pode ficar difícil de ler por pessoas e sistemas.
        </p>
        <p>
          Use uma coluna, títulos comuns e pouco enfeite. Evite tabelas grandes, barras de habilidade, ícones no lugar de palavras, fundo colorido e caixas soltas. O arquivo pode ser bonito, mas precisa ser simples de interpretar. Nomeie o arquivo de forma profissional: Curriculo_Nome_Sobrenome_Eletricista.pdf.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Informações adicionais que podem ajudar
        </h2>
        <p>
          Algumas informações adicionais fazem sentido para eletricistas porque aparecem na rotina de trabalho. CNH pode ser importante para atendimento externo, terceirizadas e equipes volantes. Disponibilidade de horário pode ajudar em manutenção, plantão, shopping, indústria ou hospital. Cidade e região de atendimento ajudam quando a vaga exige deslocamento entre clientes.
        </p>
        <p>
          Mesmo assim, seja econômico. Não coloque endereço completo, documentos pessoais, nome de familiares ou informações que não ajudam a contratação. Se a vaga pede disponibilidade para viagens, plantão ou escala, responda de forma objetiva. Se não pede, deixe para a entrevista ou para o formulário da plataforma.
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
          Estrutura final recomendada
        </h2>
        <p>
          Para a maioria das vagas, a melhor ordem é simples: cabeçalho, objetivo, resumo, experiência, cursos, formação e habilidades. Profissionais experientes podem colocar experiência antes da formação. Quem está entrando pode aproximar cursos e prática logo depois do resumo.
        </p>
        <BlogChecklist
          items={[
            "Cabeçalho com contato profissional e cidade.",
            "Objetivo com cargo-alvo direto.",
            "Resumo de 3 a 4 linhas com ambiente, serviços, ferramentas e cursos reais.",
            "Experiências em ordem cronológica inversa, incluindo autônomo quando relevante.",
            "Cursos e certificações com instituição e ano.",
            "Formação escolar ou técnica.",
            "Habilidades técnicas escolhidas conforme a vaga.",
          ]}
        />
        <p>
          A versão final deve parecer de um profissional que sabe explicar o próprio trabalho. Esse é o ponto: traduzir prática em informação clara, sem transformar o currículo em propaganda.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de enviar
        </h2>
        <p>
          Antes de mandar o currículo, faça uma revisão simples em voz alta. Se uma frase parece bonita mas você não consegue explicar o serviço em detalhes, reescreva. Se uma habilidade está na lista, mas nunca apareceu em trabalho, curso ou prática, retire ou coloque como conhecimento básico, quando isso for honesto.
        </p>
        <BlogChecklist
          items={[
            "O objetivo informa exatamente a vaga desejada?",
            "O resumo mostra tipo de serviço, ambiente, ferramenta e curso relevante?",
            "As experiências têm período, contexto e atividades explicáveis?",
            "O trabalho autônomo está identificado com clareza?",
            "NR-10, NR-35 e cursos aparecem com instituição e ano?",
            "As habilidades escolhidas aparecem na vaga ou ajudam a provar experiência?",
            "Não há dados pessoais desnecessários, frases vagas ou números sem comprovação?",
            "O arquivo final está com texto selecionável e nome profissional?",
          ]}
        />
      </section>
    </div>
  );
}
