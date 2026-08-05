import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoFazerCurriculoSimplesEProfissionalContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que faz um currículo simples parecer profissional?
        </h2>
        <p>
          Um <strong>currículo simples e profissional</strong> não é um documento pobre. É um documento que permite ao recrutador entender rapidamente seu cargo-alvo, suas experiências, sua formação e suas competências. Segundo pesquisa da Catho citada pela CNN Brasil, um recrutador leva de 6 a 10 segundos para avaliar um currículo na primeira triagem. Um estudo da consultoria norte-americana TheLadders confirma uma média de 7,4 segundos. Nesse intervalo, ele precisa encontrar cargo pretendido, experiência mais recente e formação, nessa ordem.
        </p>
        <p>
          O guia de currículos de Harvard recomenda que a linguagem seja específica, ativa, orientada a fatos e quantificável. Esse é o centro de um bom currículo: menos frases decorativas, mais evidência concreta. Em vez de tentar impressionar com design, você organiza informação útil em uma sequência previsível.
        </p>
        <p>
          Se você quer partir de um modelo editável, veja também a página de <BlogInlineLink href="/lp/template-gratis">template de currículo grátis</BlogInlineLink>. Se quer adaptar para uma vaga específica, use o fluxo de <BlogInlineLink href="/canvas">análise de currículo</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura recomendada para currículo simples
        </h2>
        <p>
          A ordem abaixo funciona para a maioria dos candidatos porque começa pelo que o recrutador precisa confirmar primeiro: contato, objetivo, aderência, histórico e formação.
        </p>
        <BlogChecklist
          items={[
            <span key="cabecalho"><strong className="text-foreground">Cabeçalho:</strong> nome completo, cidade/estado, telefone, e-mail profissional e LinkedIn.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> cargo ou área pretendida em uma frase direta.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo profissional:</strong> 3 a 4 linhas com experiência, setor, ferramentas e diferencial.</span>,
            <span key="experiencias"><strong className="text-foreground">Experiências:</strong> empresa, cargo, período e 3 a 5 entregas por função.</span>,
            <span key="formacao"><strong className="text-foreground">Formação e cursos:</strong> escolaridade, graduação, certificações e cursos relevantes.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> ferramentas, sistemas, idiomas e competências técnicas verificáveis.</span>,
          ]}
        />
        <p>
          Não inclua: CPF, RG, estado civil, número de filhos, endereço completo com CEP ou pretensão salarial (salvo se pedido expressamente no anúncio). Esses dados não participam da triagem e podem expor informações sensíveis desnecessariamente.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formatação técnica: fonte, margens e espaçamento
        </h2>
        <p>
          A formatação correta impacta tanto a leitura humana quanto a leitura automatizada por ATS. Segundo guias de carreira e análises de parsers de plataformas como Gupy e Jobscan, as regras de ouro são:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Fonte",
              recommended: "Arial, Calibri ou Helvetica, tamanho 10 a 12 pt para corpo e 14 a 16 pt para nome.",
              avoid: "Fontes decorativas (Script, Comic Sans) ou tamanhos abaixo de 9 pt.",
            },
            {
              label: "Layout",
              recommended: "Coluna única, leitura de cima para baixo, sem caixas de texto ou tabelas invisíveis.",
              avoid: "Duas colunas, barras laterais, ícones ou gráficos de habilidade.",
            },
            {
              label: "Margens",
              recommended: "Entre 1,5 cm e 2,5 cm nas quatro laterais. Espaçamento entre linhas de 1.15 a 1.5.",
              avoid: "Margens de 0,5 cm para comprimir conteúdo ou margens largas que desperdiçam espaço.",
            },
            {
              label: "Formato de arquivo",
              recommended: "PDF com texto selecionável, gerado de Word ou Google Docs (não escaneado/imagem).",
              avoid: "PDF de imagem, .docx com macros, ou arquivo nomeado como curriculo_final2.pdf.",
            },
          ]}
        />
        <p>
          Para saber se o seu PDF é legível por ATS, abra o arquivo e tente selecionar o texto com o mouse. Se o texto for selecionável, o parser consegue extrair os dados. Se não, o currículo será tratado como imagem e ignorado. Para mais contexto sobre triagem automatizada, leia o guia sobre <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo pronto de currículo simples para copiar
        </h2>
        <BlogExampleBox title="Estrutura base completa">
          <p className="font-semibold text-foreground">Seu Nome Sobrenome</p>
          <p>Cidade, Estado | (00) 00000-0000 | email.profissional@email.com | linkedin.com/in/seunome</p>
          <p className="font-semibold text-foreground">Objetivo</p>
          <p>Auxiliar Administrativo / Atendimento ao Cliente.</p>
          <p className="font-semibold text-foreground">Resumo profissional</p>
          <p>Profissional com 2 anos de experiência em atendimento ao público, organização de documentos e apoio a rotinas administrativas. Conhecimento em Excel intermediário, controle de planilhas de pedidos e comunicação com clientes por telefone e WhatsApp.</p>
          <p className="font-semibold text-foreground">Experiência profissional</p>
          <p>Empresa Exemplo | Auxiliar Administrativo | Jan/2024 - Atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organizei documentos físicos e digitais para controle interno da equipe de 8 pessoas.</li>
            <li>Realizei atendimento a clientes por telefone, e-mail e WhatsApp, com registro de 40+ solicitações/dia.</li>
            <li>Atualizei planilhas de acompanhamento de pedidos, prazos e pagamentos, reduzindo atrasos em 15%.</li>
          </ul>
          <p className="font-semibold text-foreground">Formação</p>
          <p>Ensino Médio Completo | Escola Estadual Exemplo | 2023</p>
          <p>Curso: Excel Intermediário | Fundação Bradesco | 40h | 2024</p>
          <p className="font-semibold text-foreground">Habilidades</p>
          <p>Excel intermediário | Atendimento ao cliente | Organização de arquivos | Emissão de notas | Digitação</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever bullets de experiência com a fórmula Ação + Contexto + Resultado
        </h2>
        <p>
          O guia de currículos de Harvard ensina que cada bullet point deve começar com um verbo de ação, situar a atividade em um contexto e, quando possível, quantificar o resultado. Essa estrutura transforma descrições genéricas em evidências de entrega. O recrutador lê entregas, não responsabilidades.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Atendimento",
              recommended: "Realizei atendimento a 50+ clientes/dia por telefone e WhatsApp, com registro de solicitações em sistema interno.",
              avoid: "Responsável pelo atendimento ao cliente.",
            },
            {
              label: "Organização",
              recommended: "Organizei arquivo de 2.000+ documentos fiscais, reduzindo o tempo de busca de 15 min para 3 min.",
              avoid: "Organizava documentos do setor.",
            },
            {
              label: "Vendas",
              recommended: "Atingi 110% da meta mensal de vendas no varejo, com ticket médio de R$ 180 em produtos de beleza.",
              avoid: "Fazia vendas na loja.",
            },
            {
              label: "Processos",
              recommended: "Implementei checklist de conferência de pedidos que reduziu erros de separação de 8% para 2%.",
              avoid: "Ajudava nos processos do dia a dia.",
            },
          ]}
        />
        <p>
          Nem toda experiência tem número. Quando não tiver, use o contexto como evidência: volume de clientes atendidos por tipo, frequência da atividade, ferramentas usadas, ou escopo da responsabilidade. O importante é ser específico.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Verbos de ação para começar cada bullet
        </h2>
        <p>
          Use verbos no passado para experiências anteriores e no presente para o cargo atual. Evite &ldquo;responsável por&rdquo;, &ldquo;participei de&rdquo; ou &ldquo;auxiliei em&rdquo; como único verbo. Quanto mais preciso o verbo, mais clara a competência.
        </p>
        <BlogExampleBox title="Verbos por categoria">
          <p className="font-semibold text-foreground">Execução e entrega:</p>
          <p>Executei, realizei, implementei, conduzi, operacionalizei, finalizei, entreguei, produzi.</p>
          <p className="font-semibold text-foreground">Organização e controle:</p>
          <p>Organizei, controlei, monitorei, acompanhei, registrei, conferi, classifiquei, arquivei.</p>
          <p className="font-semibold text-foreground">Atendimento e comunicação:</p>
          <p>Atendi, orientei, esclareci, negociei, mediei, reportei, comuniquei, apresentei.</p>
          <p className="font-semibold text-foreground">Melhoria e análise:</p>
          <p>Reduzi, otimizei, identifiquei, propus, simplifiquei, padronizei, automatizei, revisei.</p>
          <p className="font-semibold text-foreground">Liderança e colaboração:</p>
          <p>Coordenei, supervisionei, treinei, deleguei, apoiei, colaborei, representei, facilitei.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever objetivo e resumo profissional
        </h2>
        <p>
          O objetivo deve ser curto. Ele não precisa dizer que você quer crescer, aprender ou contribuir com a empresa. Isso é esperado. O que ele precisa dizer é <strong>qual vaga você busca</strong>.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Objetivo",
              recommended: "Objetivo: Assistente Administrativo / Recepção.",
              avoid: "Busco uma oportunidade para mostrar meu potencial e crescer junto com a empresa.",
            },
            {
              label: "Resumo",
              recommended: "2 anos de experiência em atendimento e rotinas administrativas. Conhecimento em Excel, controle de planilhas de pedidos e emissão de notas fiscais.",
              avoid: "Profissional dinâmico, proativo, comunicativo, resiliente e apaixonado por desafios.",
            },
            {
              label: "Habilidades",
              recommended: "Excel intermediário, atendimento ao cliente, emissão de notas, organização de arquivos.",
              avoid: "Pontualidade, garra, força de vontade e facilidade de aprendizado sem contexto.",
            },
          ]}
        />
        <p>
          O resumo profissional funciona como um pitch de 4 linhas. Ele deve conter: tempo de experiência, área principal, 2 a 3 ferramentas/conhecimentos e o tipo de entrega que você faz. Se for seu primeiro emprego, substitua &ldquo;experiência&rdquo; por &ldquo;formação&rdquo; e &ldquo;conhecimentos práticos&rdquo;.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Palavras-chave: como usar sem parecer artificial
        </h2>
        <p>
          Plataformas de recrutamento filtram currículos por palavras-chave antes que qualquer pessoa leia o documento. Segundo análise da Robert Half, a triagem de currículos ocupa a maior parte do tempo do processo seletivo, e os termos buscados vêm diretamente da descrição da vaga.
        </p>
        <p>
          A regra prática é: leia o anúncio da vaga, identifique os termos técnicos que se repetem (ferramentas, certificações, atividades) e use exatamente esses termos nas seções de habilidade e experiência, desde que sejam verdadeiros para você.
        </p>
        <BlogExampleBox title="Exemplo de espelhamento de palavras-chave">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p><em>Atendimento ao cliente, emissão de notas fiscais, controle de contas a pagar, Excel intermediário.</em></p>
          <p className="font-semibold text-foreground">Currículo espelha:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento ao cliente por telefone e e-mail, com registro de 30+ chamados/dia.</li>
            <li>Emissão de notas fiscais de serviço e produto via sistema ERP.</li>
            <li>Controle de contas a pagar em planilha Excel, com conciliação semanal.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Não repita a mesma palavra 10 vezes achando que isso melhora ranking. O ATS moderno identifica keyword stuffing. Use o termo no contexto real de uma atividade.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como fazer currículo sem experiência
        </h2>
        <p>
          Sem experiência formal, o currículo deve mostrar sinais de responsabilidade e aprendizado. Isso inclui projetos escolares, cursos livres, trabalhos voluntários, atividades em negócio de família, participação em eventos, monitorias e tarefas informais que demonstrem comportamento profissional.
        </p>
        <BlogExampleBox title="Exemplo para quem nunca trabalhou com carteira assinada">
          <p className="font-semibold text-foreground">Vivência complementar</p>
          <p>Organização de estoque e atendimento em negócio familiar | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio no atendimento a clientes por WhatsApp e presencialmente, registrando pedidos em caderno de controle.</li>
            <li>Organização de produtos por categoria, conferência de entradas e atualização de lista de preços.</li>
            <li>Controle simples de pedidos em planilha Google Sheets, com registro de status e valores.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Para um passo a passo dedicado a esse público, leia o guia de <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo para primeiro emprego sem experiência</BlogInlineLink>. Se o caso for estágio acadêmico, veja <BlogInlineLink href="/blog/curriculo-para-estagio-como-fazer">currículo para estágio</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Currículo por perfil: adaptações que fazem diferença
        </h2>
        <p>
          A estrutura base é a mesma, mas cada perfil profissional tem particularidades que influenciam quais seções priorizar e como descrever as experiências:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Operacional/Serviços",
              recommended: "Priorize ferramentas, EPIs, rotinas e volume de atendimento. Cite certificações (NR-10, NR-35, CNH).",
              avoid: "Listar soft skills genéricas sem contexto operacional.",
            },
            {
              label: "Administrativo",
              recommended: "Destaque sistemas (ERP, Excel, Google Workspace), volume de documentos e rotinas de controle.",
              avoid: "Descrever apenas cargo sem detalhar ferramentas ou processos.",
            },
            {
              label: "Comercial/Vendas",
              recommended: "Cite meta atingida, ticket médio, canal de venda e tipo de produto/público.",
              avoid: "Dizer apenas que vendia produtos sem contexto de resultado.",
            },
            {
              label: "Tecnologia",
              recommended: "Liste stack, projetos com link, metodologias (Scrum, Git) e tipo de entrega.",
              avoid: "Barras de progresso de linguagens ou listar 20 tecnologias sem profundidade.",
            },
          ]}
        />
        <p>
          Guias mais detalhados por perfil: <BlogInlineLink href="/blog/curriculo-para-motorista">motorista</BlogInlineLink>, <BlogInlineLink href="/blog/curriculo-para-eletricista">eletricista</BlogInlineLink>, <BlogInlineLink href="/blog/curriculo-para-servicos-gerais">serviços gerais</BlogInlineLink>, <BlogInlineLink href="/blog/curriculo-para-programador-junior">desenvolvedor júnior</BlogInlineLink> e <BlogInlineLink href="/blog/curriculo-auxiliar-administrativo">assistente administrativo</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros que fazem um currículo simples parecer amador
        </h2>
        <BlogChecklist
          items={[
            "E-mail informal ou com apelidos (gatinha_2003@, joaozinho.brabo@).",
            "Endereço completo com CEP, CPF, RG ou estado civil. Nenhum desses dados participa da triagem.",
            "Objetivo genérico que não cita cargo nem área pretendida.",
            "Experiências sem datas ou sem descrição de atividades reais.",
            "Cursos sem carga horária, sem instituição ou sem relação com a vaga.",
            "Arquivo chamado curriculo_final_agora_vai.pdf em vez de Curriculo_Nome_Sobrenome.pdf.",
            "Layout com colunas, ícones, barras de habilidade ou texto inserido como imagem.",
            "Foto 3x4 sem que a vaga tenha solicitado expressamente.",
            "Resumo com adjetivos genéricos (dinâmico, proativo, resiliente) sem uma evidência sequer.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como enviar o currículo por e-mail, WhatsApp e plataformas
        </h2>
        <p>
          O canal de envio muda a forma como o recrutador recebe e abre o arquivo. Adapte o formato para cada situação:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "E-mail",
              recommended: "PDF anexo + assunto claro (Currículo - Nome - Vaga). Corpo do e-mail com 3 linhas: apresentação, vaga pretendida e disponibilidade.",
              avoid: "Currículo no corpo do e-mail, sem assunto, ou com anexo em .docx desformatado.",
            },
            {
              label: "WhatsApp",
              recommended: "PDF como documento (não como foto). Mensagem curta: nome, vaga e disponibilidade.",
              avoid: "Print do currículo como imagem, áudio longo ou mensagem sem identificação.",
            },
            {
              label: "Plataforma (Gupy, Catho, InfoJobs)",
              recommended: "Preencha todos os campos do formulário. Anexe o PDF como complemento, mas saiba que o ATS lê os campos preenchidos.",
              avoid: "Deixar campos vazios achando que o PDF resolve. O parser lê os campos estruturados primeiro.",
            },
          ]}
        />
        <p>
          Para entender como os sistemas ATS fazem a triagem dentro dessas plataformas, leia o guia sobre <BlogInlineLink href="/blog/como-passar-na-gupy-dicas-curriculo">como passar na Gupy</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Situações especiais: lacuna, trabalho informal e transição
        </h2>
        <p>
          Nem toda trajetória segue a sequência linear escola → estágio → emprego. Se a sua tem particularidades, consulte os guias específicos para manter a clareza sem inventar dados:
        </p>
        <BlogChecklist
          items={[
            <span key="lacuna"><BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">Lacuna no currículo</BlogInlineLink> — como explicar períodos sem registro formal.</span>,
            <span key="informal"><BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">Trabalho informal</BlogInlineLink> — bicos, apoios e atividades sem carteira assinada.</span>,
            <span key="autonomo"><BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">Trabalho autônomo</BlogInlineLink> — prestação de serviço independente ou via MEI.</span>,
            <span key="transicao"><BlogInlineLink href="/blog/curriculo-para-transicao-de-carreira">Transição de carreira</BlogInlineLink> — como reposicionar experiência anterior para nova área.</span>,
            <span key="retorno"><BlogInlineLink href="/blog/curriculo-para-voltar-ao-mercado-de-trabalho">Retorno ao mercado</BlogInlineLink> — volta após pausa longa por maternidade, doença ou cuidado familiar.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "O nome do arquivo está no padrão Curriculo_Nome_Sobrenome.pdf?",
            "O currículo cabe em 1 página (início de carreira) ou até 2 páginas (histórico extenso)?",
            "O texto é selecionável no PDF (não é imagem escaneada)?",
            "A fonte é legível e de tamanho entre 10 e 12 pt?",
            "O layout é coluna única, sem tabelas, sem caixas de texto e sem ícones?",
            "A vaga pretendida aparece no objetivo ou no resumo?",
            "As palavras-chave da vaga estão presentes com contexto real?",
            "Cada bullet de experiência começa com verbo de ação?",
            "Telefone, e-mail e LinkedIn foram revisados e estão funcionando?",
            "Nenhum dado sensível (CPF, RG, endereço completo) foi incluído?",
          ]}
        />
        <p>
          Se quiser testar o currículo contra uma vaga real antes de enviar, use o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink>: cole a descrição da vaga, envie seu currículo e veja uma versão otimizada com score ATS.
        </p>
      </section>
    </div>
  );
}
