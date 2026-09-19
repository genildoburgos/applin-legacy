import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaMotoristaContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Comece pelo que a vaga precisa confirmar
        </h2>
        <p>
          Um <strong>currículo para motorista</strong> deve provar, logo no início, que você pode dirigir o veículo certo, na rotina certa e com responsabilidade. Isso inclui categoria da CNH, EAR quando aplicável, tipos de veículos conduzidos, regiões atendidas, transporte de passageiros ou cargas, entregas, coletas, documentação e histórico de segurança.
        </p>
        <p>
          ATS é apenas o nome dado a sistemas que ajudam empresas a organizar currículos. Para passar por essa leitura inicial, você não precisa escrever difícil. Precisa usar palavras reais da profissão: CNH, categoria, rota, entrega, coleta, passageiro, caminhão, van, ônibus, veículo leve, nota fiscal, checklist, atendimento e disponibilidade.
        </p>
        <p>
          Se a base do documento ainda está bagunçada, veja o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>. Aqui o foco é mostrar experiência de motorista sem inventar curso, número ou requisito que você não tem.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          CNH, EAR e cursos: informe com precisão
        </h2>
        <p>
          A CNH deve aparecer de forma objetiva: categoria A, B, C, D, E ou combinações, conforme o documento que você possui. Não escreva apenas &ldquo;habilitado&rdquo; quando a vaga precisa saber se você pode dirigir carro, van, caminhão, ônibus ou carreta.
        </p>
        <p>
          EAR significa Exerce Atividade Remunerada. Serviços oficiais de trânsito explicam que essa observação identifica quem usa veículo para trabalhar e exige avaliação psicológica para inclusão. No currículo, a regra é simples: coloque EAR se ela está registrada na sua CNH e se a vaga tem relação com direção remunerada.
        </p>
        <p>
          Cursos especializados também não são universais. A SENATRAN informa que há cursos obrigatórios para atividades específicas, como transporte de passageiros, transporte escolar, produtos perigosos, veículos de emergência, motofrete e outras situações. Portanto, MOPP, transporte coletivo ou escolar devem aparecer apenas quando você concluiu o curso e quando ele conversa com a vaga.
        </p>
        <BlogExampleBox title="Como escrever sem exagero">
          <p><strong className="text-foreground">Informações adicionais:</strong> CNH categoria D, EAR registrada, curso de transporte coletivo de passageiros concluído em [ano], disponibilidade para rotas urbanas e intermunicipais.</p>
          <p><strong className="text-foreground">Evite:</strong> CNH completa, todos os cursos, motorista para qualquer vaga.</p>
        </BlogExampleBox>
      </section>

      
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como colocar a CNH e EAR no currículo
        </h2>
        <p>
          Muitos motoristas perdem oportunidades porque escondem a categoria da CNH ou a observação EAR (Exerce Atividade Remunerada) no final do documento. Se a vaga exige direção, a sua habilitação é a sua porta de entrada e deve estar visível no início do currículo.
        </p>
        <p>
          Você pode incluir essas informações logo abaixo dos seus dados de contato (no cabeçalho) ou na seção de &quot;Informações Adicionais&quot;. 
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Cabeçalho",
              recommended: "João Silva | (11) 99999-9999 | CNH: Categoria D (EAR)",
              avoid: "João Silva | Habilitado há 10 anos",
            },
            {
              label: "Resumo Profissional",
              recommended: "Motorista rodoviário com CNH E e EAR, experiente em rotas...",
              avoid: "Motorista experiente com todos os documentos em dia.",
            },
            {
              label: "Informações Adicionais",
              recommended: "CNH: Categoria D com EAR registrada. Disponibilidade para viagens.",
              avoid: "Possuo CNH.",
            },
          ]}
        />
        <p>
          Lembre-se: só coloque EAR se essa observação estiver oficialmente impressa ou registrada na sua CNH digital. Caso você esteja em processo de inclusão, informe isso apenas na entrevista.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Escolha um objetivo direto
        </h2>
        <p>
          O <strong>objetivo currículo motorista</strong> funciona melhor quando aponta para o tipo de vaga. &ldquo;Motorista&rdquo; pode significar entregas urbanas, ônibus rodoviário, caminhão, aplicativo, executivo, utilitário, coleta, distribuição ou transporte escolar. Quanto mais claro, menos o recrutador precisa adivinhar.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Urbano",
              recommended: "Motorista urbano categoria D para transporte de passageiros ou rotas fixas.",
              avoid: "Busco vaga de motorista para crescer.",
            },
            {
              label: "Rodoviário",
              recommended: "Motorista rodoviário com disponibilidade para viagens e experiência em rotas interestaduais.",
              avoid: "Motorista com disponibilidade total.",
            },
            {
              label: "Entregas",
              recommended: "Motorista entregador categoria B para rotas urbanas, coletas e entregas com conferência de documentos.",
              avoid: "Motorista dinâmico e comunicativo.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Resumo profissional para motorista
        </h2>
        <p>
          O resumo deve juntar os fatos que tornam você compatível com a vaga: veículo, tipo de rota, carga ou passageiro, atendimento, documentos e segurança. Não precisa virar propaganda pessoal. Duas ou três frases bastam.
        </p>
        <BlogExampleBox title="Resumo para motorista urbano">
          <p>
            Motorista categoria [categoria] com experiência em rotas urbanas em [cidade/região], atendimento a passageiros/clientes e cumprimento de horários definidos. Vivência com checklist do veículo, direção defensiva praticada na rotina e comunicação com equipe operacional.
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Resumo para motorista rodoviário">
          <p>
            Motorista com experiência em viagens [regionais/interestaduais], condução de [tipo de veículo] e conferência de documentação de viagem. Disponibilidade para rotas longas, atenção a paradas programadas e histórico de cumprimento de procedimentos de segurança.
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Resumo para motorista de entregas">
          <p>
            Motorista entregador com atuação em coletas e entregas em [região], condução de [veículo], contato com clientes e conferência de notas, comprovantes ou pedidos. Experiência em organização de rota e cuidado com prazos de entrega.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Experiência: veículo, rota, responsabilidade e evidência
        </h2>
        <p>
          A descrição de experiência deve responder quatro perguntas: que veículo você conduzia, onde ou em que tipo de rota atuava, o que transportava e quais responsabilidades tinha além de dirigir. A CBO de motorista de caminhão, por exemplo, cita transporte, coleta e entrega de cargas, verificação de documentação, definição de rotas e regularidade do transporte. Use isso como inspiração de cobertura, não como texto pronto.
        </p>
        <BlogChecklist
          items={[
            <span key="veiculo"><strong className="text-foreground">Veículos:</strong> carro, utilitário, van, VUC, caminhão, ônibus, carreta ou moto, conforme sua experiência real.</span>,
            <span key="rotas"><strong className="text-foreground">Rotas:</strong> bairro, região metropolitana, interior, interestadual, rota fixa, rota variável ou atendimento sob demanda.</span>,
            <span key="transporte"><strong className="text-foreground">Transporte:</strong> passageiros, mercadorias, documentos, alimentos, materiais de construção, cargas fracionadas ou encomendas.</span>,
            <span key="documentos"><strong className="text-foreground">Documentos:</strong> nota fiscal, romaneio, comprovante, ordem de coleta, checklist ou aplicativo de entrega, se você realmente usava.</span>,
            <span key="seguranca"><strong className="text-foreground">Segurança:</strong> inspeção básica, direção defensiva, controle de jornada, comunicação de avarias e respeito a procedimentos internos.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Antes e depois usando os mesmos fatos
        </h2>
        <p>
          Um currículo fraco nem sempre mente; muitas vezes ele só resume demais. O ajuste é acrescentar contexto verificável sem criar resultado artificial.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Entrega urbana",
              recommended: "Realizei entregas urbanas em [região], conduzindo [veículo], conferindo pedidos e registrando comprovantes de entrega ao final da rota.",
              avoid: "Fazia entregas pela cidade.",
            },
            {
              label: "Passageiros",
              recommended: "Conduzi passageiros em rota [urbana/rodoviária], mantendo comunicação com equipe operacional, atenção a horários e orientação básica aos usuários.",
              avoid: "Transportava pessoas com segurança.",
            },
            {
              label: "Caminhão",
              recommended: "Atuei no transporte de cargas em [tipo de rota], com conferência de documentos, vistoria básica do veículo e comunicação de ocorrências à base.",
              avoid: "Motorista de caminhão experiente.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Habilidades de motorista profissional
        </h2>
        <p>
          As melhores <strong>habilidades motorista profissional</strong> são observáveis. Em vez de listar &ldquo;responsável, pontual e proativo&rdquo;, mostre como essa responsabilidade aparecia na rotina.
        </p>
        <BlogChecklist
          items={[
            "Direção defensiva aplicada em rotas urbanas, rodoviárias ou de entrega.",
            "Conferência de documentos, pedidos, notas, comprovantes ou checklist do veículo.",
            "Atendimento cordial a passageiros, clientes, portarias, recepção ou equipe de expedição.",
            "Organização de rotas e comunicação sobre atrasos, avarias ou mudanças de trajeto.",
            "Zelo por limpeza, conservação e comunicação preventiva sobre manutenção do veículo.",
            "Uso de aplicativo de rotas, rastreador, sistema de entrega ou rádio, quando fizer parte da sua experiência real.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Adapte sem misturar funções diferentes
        </h2>
        <p>
          Motorista urbano, rodoviário e de entregas não são o mesmo currículo com palavras trocadas. Para transporte urbano, valorize atendimento, horários, rota fixa, segurança com passageiros e comunicação. Para rodoviário, destaque disponibilidade, viagens, paradas, documentação, veículo maior e regularidade. Para entregas, fale de coleta, conferência, comprovantes, organização de rota e contato com cliente. Em alguns casos, motoristas de veículos leves também apoiam em rotinas de <BlogInlineLink href="/blog/curriculo-para-servicos-gerais">serviços gerais</BlogInlineLink> ou carregamento de materiais, o que deve ser descrito de forma objetiva.
        </p>
        <p>
          Leia a vaga e marque o que é requisito real. Se ela pede CNH D e você tem B, não tente contornar. Se pede EAR e você não tem, não coloque. Se menciona MOPP e sua experiência foi com entrega comum, não invente transporte de produto perigoso. Um currículo honesto é mais forte quando explica bem o que você de fato fez.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Atendimento e postura contam, mas precisam de contexto
        </h2>
        <p>
          Motorista não trabalha só com volante. Muitas vagas envolvem contato com passageiros, porteiros, conferentes, clientes, expedição, fiscalização, supervisores ou equipe de logística. Se esse contato existia na sua rotina, mostre como acontecia. &ldquo;Bom atendimento&rdquo; é fraco; &ldquo;orientação a passageiros sobre embarque e desembarque&rdquo; é mais claro.
        </p>
        <p>
          Para entregas, cite conferência no recebimento, cuidado na entrega, comunicação de divergências e registro de comprovantes. Para transporte de passageiros, fale de cumprimento de horários, informação ao usuário, condução segura e comunicação com a base. Para motorista rodoviário, destaque comunicação sobre ocorrências, paradas, documentação e cuidado com o veículo durante a viagem.
        </p>
        <BlogExampleBox title="Exemplos de atendimento sem exagero">
          <ul className="list-disc space-y-2 pl-6">
            <li>Atendimento a clientes no momento da entrega, com conferência de pedido e registro de comprovante.</li>
            <li>Orientação a passageiros sobre embarque, desembarque e horários da rota, conforme procedimento da empresa.</li>
            <li>Comunicação de atrasos, ocorrências de trânsito e necessidade de manutenção à equipe responsável.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Segurança e manutenção preventiva no texto
        </h2>
        <p>
          Histórico de segurança não precisa virar promessa. Se você não tem um indicador formal, use evidências de rotina: checklist antes da saída, comunicação de avarias, cuidado com pneus, luzes, documentação, limpeza do veículo, respeito aos horários de descanso e direção defensiva. Essas informações mostram responsabilidade sem inventar &ldquo;zero acidentes&rdquo;.
        </p>
        <p>
          Caso tenha treinamentos, inclua nome, instituição e ano. Se aprendeu na prática com orientação da empresa, descreva a rotina, não transforme isso em certificação. O mesmo vale para aplicativos e rastreadores: cite apenas os que você usou em serviço e consegue explicar em uma entrevista.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Checklist",
              recommended: "Realizei conferência básica do veículo antes das rotas, comunicando avarias e pendências à equipe operacional.",
              avoid: "Manutenção completa de veículos.",
            },
            {
              label: "Segurança",
              recommended: "Condução em rotas urbanas com atenção a horários, passageiros, sinalização e procedimentos internos.",
              avoid: "Direção perfeita e sem risco.",
            },
            {
              label: "Aplicativos",
              recommended: "Uso de [aplicativo/sistema] para rota, confirmação de entrega e registro de ocorrências.",
              avoid: "Domínio de todos os sistemas de logística.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Documentos, cargas e comprovantes
        </h2>
        <p>
          Em vagas de transporte, dirigir é parte do trabalho, mas não a única. Muitas empresas querem saber se você confere documentos, cuida de comprovantes, acompanha pedido, comunica divergência e registra ocorrências. Para cargas, cite nota fiscal, romaneio, ordem de coleta, comprovante de entrega ou checklist somente quando esses documentos faziam parte da sua rotina.
        </p>
        <p>
          Para transporte de passageiros, a documentação pode aparecer de outro jeito: escala, itinerário, lista de passageiros, controle de viagem, relatório de ocorrência ou comunicação com a base. Não misture os exemplos. Um motorista de ônibus não precisa parecer entregador, e um motorista entregador não precisa parecer rodoviário.
        </p>
        <BlogExampleBox title="Como detalhar documentação">
          <ul className="list-disc space-y-2 pl-6">
            <li>Conferência de notas fiscais e comprovantes antes da saída para rotas de entrega em [região].</li>
            <li>Registro de ocorrências de rota, avarias ou divergências de pedido em [sistema/aplicativo].</li>
            <li>Acompanhamento de escala e itinerário, com comunicação à base sobre atrasos ou mudanças de trajeto.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Disponibilidade sem prometer o impossível
        </h2>
        <p>
          Disponibilidade é uma informação importante, mas deve ser concreta. Escreva se você aceita viagens, trabalha aos finais de semana, atende turno noturno, faz rota interestadual ou tem disponibilidade para início imediato. Não coloque &ldquo;disponibilidade total&rdquo; se existem horários, família, estudo, região ou tipo de rota que limitam sua atuação.
        </p>
        <p>
          Também vale informar região de atuação quando a vaga depende de deslocamento. Exemplos: Grande Recife, Região Metropolitana de São Paulo, interior de Minas, litoral, rotas Nordeste-Sudeste. Use regiões amplas e profissionais, sem expor endereço completo.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Mini-checklist para uma vaga real
        </h2>
        <p>
          Antes de enviar, compare o anúncio com seu currículo. Se a vaga pede &ldquo;CNH D, EAR, transporte de passageiros, escala 6x1 e atendimento ao público&rdquo;, o currículo precisa mostrar exatamente o que você tem disso. Se você tem CNH D e experiência com passageiros, ótimo. Se não tem EAR, deixe fora e resolva a pendência fora do currículo.
        </p>
        <BlogChecklist
          items={[
            "Marque no anúncio categoria de CNH, EAR, curso, tipo de veículo e região.",
            "Confirme quais desses pontos você realmente possui.",
            "Reescreva o objetivo para o tipo de motorista anunciado.",
            "Coloque experiências mais parecidas com a vaga nas primeiras posições.",
            "Remova informações antigas que não ajudam, como cursos sem relação ou experiências sem transporte.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura final recomendada
        </h2>
        <p>
          Use uma página quando tiver trajetória curta ou intermediária. Duas páginas só fazem sentido quando há muitos anos de experiência, cursos e histórico de veículos ou rotas que ajudam a vaga.
        </p>
        <BlogChecklist
          items={[
            "Cabeçalho com nome, cidade/UF, telefone, e-mail e, se relevante, CNH resumida.",
            "Objetivo com o tipo de vaga: motorista entregador, urbano, rodoviário, executivo, caminhão ou ônibus.",
            "Resumo com CNH, EAR, veículo, rota, transporte e atendimento.",
            "Experiência em tópicos com ação, contexto, veículo e evidência real.",
            "Cursos e certificações com nome, instituição e ano.",
            "Habilidades técnicas e comportamentais conectadas à rotina de direção.",
            "Informações adicionais como disponibilidade para viagens, horários ou mudança, quando forem verdadeiras.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "A categoria da CNH está correta e fácil de encontrar.",
            "EAR aparece somente se está registrada e faz sentido para a vaga.",
            "Cursos como MOPP, transporte coletivo, escolar ou emergência não foram inventados.",
            "As experiências citam veículo, rota, tipo de transporte e responsabilidade.",
            "Você não colocou CPF, RG, endereço completo ou dados pessoais desnecessários.",
            "O arquivo está em PDF com texto selecionável ou DOCX quando a plataforma pedir.",
          ]}
        />
        <p>
          Para ajustar seu currículo a uma vaga específica, acesse os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>, envie seu currículo, cole a descrição da vaga e revise uma versão adaptada antes de decidir baixar.
        </p>
      </section>
    </div>
  );
}
