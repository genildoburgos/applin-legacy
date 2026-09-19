import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoColocarTrabalhoInformalNoCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Resposta direta</h2>
        <p>
          Para entender <strong>como colocar trabalho informal no currículo</strong>, comece pela verdade: escreva o serviço realizado, período aproximado, frequência, local ou contexto, responsabilidades e habilidades usadas. Não chame experiência sem carteira assinada de emprego formal e não invente empresa, contrato, cargo ou referência.
        </p>
        <p>
          Trabalho informal pode ter valor profissional. O cuidado está na forma de apresentar. O objetivo é mostrar responsabilidade real sem mascarar a ausência de registro.
        </p>
        <p>
          Muita gente chama tudo de &ldquo;bico&rdquo;, mas o currículo precisa ser mais preciso. Um bico pode envolver atendimento, entrega, limpeza, cuidado, manutenção, reposição, embalagem ou apoio administrativo simples. Se o seu bico foi em limpeza ou conservação, confira nosso guia de <BlogInlineLink href="/blog/curriculo-para-servicos-gerais">currículo para serviços gerais</BlogInlineLink>. Nomear a atividade ajuda o recrutador a enxergar competência, não apenas sobrevivência financeira.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Diferença entre trabalho informal, autônomo e emprego formal</h2>
        <p>
          Entender a diferença entre essas categorias ajuda a formatar seu currículo de maneira profissional e correta, sem confundir o recrutador:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Emprego Formal (CLT)",
              recommended: "Vínculo empregatício registrado na carteira de trabalho, com cargo, rotina e salário fixos.",
              avoid: "Simular ou inventar um vínculo CLT para trabalhos eventuais ou informais.",
            },
            {
              label: "Trabalho Autônomo",
              recommended: "Atuação independente prestando serviços para diversos clientes ou operando via MEI próprio.",
              avoid: "Inventar empresas fantasmas ou omitir que prestava serviços por conta própria.",
            },
            {
              label: "Trabalho Informal (Bico)",
              recommended: "Atividades sem vínculo ou CNPJ, frequentemente pontuais ou temporárias para complementar renda.",
              avoid: "Chamar bicos pontuais de cargos CLT longos ou omitir a natureza flexível do serviço.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Quando incluir bicos e apoios no currículo</h2>
        <p>
          Inclua trabalho informal quando ele mostra habilidade relacionada à vaga, ocupou um período relevante, explica parte da sua trajetória ou demonstra responsabilidade. Se foi um bico muito antigo e sem relação com o cargo, talvez seja melhor deixar de fora.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Vale incluir",
              recommended: "Apoio em loja familiar com atendimento, caixa simples e organização de estoque para vaga de comércio.",
              avoid: "Citar qualquer bico antigo só para preencher espaço.",
            },
            {
              label: "Pode resumir",
              recommended: "Serviços pontuais de limpeza residencial aos fins de semana, quando a vaga pede rotina, cuidado e confiança.",
              avoid: "Transformar atividade eventual em experiência longa e diária.",
            },
            {
              label: "Melhor retirar",
              recommended: "Atividade sem relação com a vaga e que não ajuda a provar competência atual.",
              avoid: "Currículo cheio de experiências desconectadas.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como descrever atividade realizada e responsabilidade real</h2>
        <p>
          Use um título honesto. Algumas opções são &ldquo;Trabalho informal em [área]&rdquo;, &ldquo;Serviços pontuais de [atividade]&rdquo;, &ldquo;Apoio em comércio familiar&rdquo; ou &ldquo;Experiência sem registro em [função]&rdquo;. Depois, detalhe a frequência.
        </p>
        <BlogExampleBox title="Modelo editável">
          <p className="font-semibold text-foreground">Trabalho informal em [atividade] | [cidade/UF] | [mês/ano aproximado] - [mês/ano aproximado]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Realização de [tipo de serviço] em [ambiente/contexto], com frequência [diária/semanal/eventual].</li>
            <li>Responsável por [atividade principal] e apoio em [atividade complementar verdadeira].</li>
            <li>Contato com [público atendido] e uso de [habilidade/ferramenta realmente utilizada].</li>
            <li>Referência disponível mediante autorização de [cliente/responsável/familiar/gestor], quando houver.</li>
          </ul>
        </BlogExampleBox>
      </section>

      
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como descrever &quot;bicos&quot; variados e intermitentes</h2>
        <p>
          Muitos profissionais realizam diversos bicos simultâneos para complementar a renda: ajudam em uma feira na sexta, fazem faxina no sábado e atuam como garçom no domingo. Colocar cada um deles como uma experiência separada pode deixar o currículo longo e confuso.
        </p>
        <p>
          A melhor estratégia é agrupar essas atividades sob um único título profissional, mostrando proatividade e foco.
        </p>
        <BlogExampleBox title='Agrupando bicos no currículo'>
          <p className="font-semibold text-foreground">Prestador de Serviços Independentes | 2023 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atuação flexível em atendimento ao público, limpeza de ambientes e apoio em eventos, demonstrando adaptabilidade e comprometimento.</li>
            <li>Apoio na organização de estoque e reposição de mercadorias em comércios locais durante períodos de alta demanda.</li>
            <li>Experiência com rotinas dinâmicas, garantindo agilidade e cumprimento de horários em diferentes frentes de trabalho.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Esse formato transforma &quot;bicos soltos&quot; em uma experiência sólida de &quot;prestação de serviços independentes&quot;, valorizando suas habilidades transferíveis (atendimento, organização, cumprimento de horários).
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Exemplos práticos de bicos e trabalhos sem registro</h2>
        <p>
          Veja a seguir modelos de descrição de bicos e experiências informais baseados em casos reais do mercado. Você pode copiar e adaptar:
        </p>
        <BlogExampleBox title="1. Bico no currículo (Reparos rápidos/Pintura)">
          <p className="font-semibold text-foreground">Prestador de Serviços Gerais (Autônomo) | 2023 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Execução eventual de serviços de repintura de paredes, pequenos reparos hidráulicos e elétricos em residências.</li>
            <li>Uso de ferramentas manuais e elétricas próprias, garantindo a organização e a limpeza das áreas após a conclusão.</li>
            <li>Negociação direta de orçamentos e prazos com os proprietários.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="2. Experiência sem carteira assinada (Auxiliar de cozinha)">
          <p className="font-semibold text-foreground">Auxiliar de Cozinha | Restaurante e Lanchonete | 2022 - 2023</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio no preparo de ingredientes, higienização de utensílios e organização geral da área de cocção.</li>
            <li>Cumprimento rigoroso de regras de higiene e conservação de alimentos em ritmo acelerado de atendimento.</li>
            <li>Colaboração direta com a equipe de cozinheiros para montagem ágil de pratos nos horários de pico.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="3. Apoio em comércio familiar (Mercearia)">
          <p className="font-semibold text-foreground">Apoio Operacional em Comércio Familiar | 2023 - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes, operação simples de caixa e reposição física de mercadorias nas prateleiras.</li>
            <li>Responsável pela conferência diária do estoque e registro de pedidos junto a fornecedores locais.</li>
            <li>Zelo pela limpeza e organização do espaço de atendimento e armazenamento de produtos.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="4. Trabalho não registrado (Entregador local)">
          <p className="font-semibold text-foreground">Entregador Independente | Entregas sob demanda | 2021 - 2023</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Coleta e entrega de produtos para comércios locais e clientes residenciais na região de Salvador/BA.</li>
            <li>Planejamento de rotas diárias para otimizar o tempo e reduzir o consumo de combustível.</li>
            <li>Resolução simples de problemas na entrega e reporte de status aos lojistas parceiros.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="5. Experiência não comprovada (Cuidador autônomo)">
          <p className="font-semibold text-foreground">Acompanhante de Idosos (Atuação autônoma) | 2020 - 2022</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio na rotina diária de pessoa idosa, incluindo acompanhamento a consultas médicas, preparo de refeições e controle de horários de medicamentos.</li>
            <li>Estímulo a atividades físicas leves e acompanhamento em caminhadas diárias.</li>
            <li>Comunicação constante com a família para reporte de bem-estar e necessidades do idoso.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Antes e depois com os mesmos fatos</h2>
        <p>
          Fatos do exemplo: Paula ajudou em uma mercearia da família aos sábados durante 2024, atendia clientes, organizava prateleiras e embalava pedidos. Não tinha carteira assinada, salário fixo ou cargo formal.
        </p>
        <BlogExampleBox title="Exemplo ruim e versão melhor">
          <p className="font-semibold text-foreground">Ruim:</p>
          <p><em>Funcionária de mercado, responsável por vendas, estoque e atendimento. Experiência comprovada em comércio.</em></p>
          <p className="font-semibold text-foreground">Melhor:</p>
          <p><em>Apoio informal em comércio familiar | 2024. Atuação aos sábados em mercearia da família, com atendimento a clientes, organização de prateleiras e embalagem de pedidos, sem vínculo formal.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Período aproximado e frequência</h2>
        <p>
          Datas aproximadas são perfeitamente aceitáveis quando você não tem o registro formal exato da data de admissão e demissão, desde que sejam honestas. No currículo, você pode descrever o período por ano ou semestre (ex: &ldquo;Primeiro semestre de 2024&rdquo; ou &ldquo;2023 - 2024&rdquo;) e complementar com a frequência real do trabalho (ex: &ldquo;finais de semana&rdquo;, &ldquo;sob demanda&rdquo;, &ldquo;duas vezes por semana&rdquo;).
        </p>
        <p>
          Não aumente a carga horária ou o período para fazer a experiência parecer maior. A transparência sobre a frequência demonstra que você valoriza a verdade e evita contradições na entrevista caso o recrutador pergunte detalhes da rotina.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Referências legítimas e provas da atividade</h2>
        <p>
          Em experiência sem carteira assinada, referências podem ser úteis, mas devem ser autorizadas. Você também pode preparar provas profissionais para apresentar apenas se pedirem.
        </p>
        <BlogChecklist
          items={[
            "Nome de responsável, cliente ou familiar somente com autorização.",
            "Declaração simples de quem acompanhou o trabalho, quando fizer sentido.",
            "Fotos de serviço sem expor pessoas, endereço ou informações privadas.",
            "Mensagens profissionais, recibos ou registros de pedido quando existirem.",
            "Explicação clara do que você fazia, com exemplos de rotina.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como destacar a responsabilidade real sem fingir vínculo</h2>
        <p>
          Adaptação não é invenção. Se a vaga pede atendimento ao cliente e você fez entregas, destaque comunicação, confirmação de endereço, pontualidade e resolução de dúvidas. Se a vaga pede organização, destaque reposição, limpeza, conferência e rotina.
        </p>
        <BlogExampleBox title="Adaptação para vaga de atendente">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p><em>Atendimento ao público, organização de produtos e apoio em caixa.</em></p>
          <p className="font-semibold text-foreground">Currículo pode dizer, se for verdadeiro:</p>
          <p><em>Apoio informal em comércio familiar, com atendimento a clientes, organização de prateleiras, embalagem de pedidos e suporte ao responsável durante períodos de maior movimento.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Erros que você deve evitar</h2>
        <p>
          <strong>Dica do Applin:</strong> O erro mais frequente em experiências sem registro é tentar descrever a atividade como se fosse um cargo corporativo de grande responsabilidade (ex: &ldquo;Diretor Operacional de Logística&rdquo; quando o trabalho era de entregador local sob demanda). A clareza simples e honesta de citar a atividade exata gera muito mais confiança e convites para entrevistas.
        </p>
        <BlogChecklist
          items={[
            "Falsificar vínculo, registro em carteira, contrato ou cargo.",
            "Inventar empresa ou usar nome de cliente sem autorização.",
            "Colocar datas exatas que você não sabe confirmar.",
            "Descrever trabalho eventual como experiência contínua.",
            "Omitir que era apoio familiar quando isso muda o contexto.",
            "Usar linguagem vaga como bicos diversos sem explicar serviço.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Checklist para experiências sem registro</h2>
        <p>
          Trabalho informal bem descrito não precisa pedir desculpa. Ele precisa ser legível, verdadeiro e conectado ao cargo. Se você precisa de uma formatação geral limpa, utilize nosso modelo de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>. Se a dúvida principal for uma pausa sem trabalho, leia também o guia de <BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">como explicar lacuna no currículo</BlogInlineLink>. Se a atuação foi independente e recorrente, o guia de <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink> pode ser mais adequado.
        </p>
        <BlogChecklist
          items={[
            "O tipo de serviço está claro?",
            "O período é aproximado, mas verdadeiro?",
            "A frequência evita exagero?",
            "As responsabilidades são atividades que você realmente fez?",
            "A experiência não parece emprego formal falso?",
            "Há referência ou prova legítima se a empresa perguntar?",
          ]}
        />
        <p>
          Para transformar essas informações em uma versão alinhada à vaga, use os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>: cole a vaga, envie seu currículo e revise uma adaptação antes de decidir.
        </p>
      </section>
    </div>
  );
}
