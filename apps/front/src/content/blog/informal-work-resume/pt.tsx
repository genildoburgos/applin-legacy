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
          Muita gente chama tudo de &ldquo;bico&rdquo;, mas o currículo precisa ser mais preciso. Um bico pode envolver atendimento, entrega, limpeza, cuidado, manutenção, reposição, embalagem ou apoio administrativo simples. Nomear a atividade ajuda o recrutador a enxergar competência, não apenas sobrevivência financeira.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Diferença entre atividade informal e vínculo formal</h2>
        <p>
          O IBGE usa uma proxy de informalidade que inclui, entre outros casos, empregados sem vínculo com a empresa, trabalhadores por conta própria sem CNPJ e trabalhadores familiares auxiliares. Para o currículo, isso significa uma coisa prática: existiu trabalho, mas ele não seguiu o formato formal esperado por uma vaga CLT.
        </p>
        <p>
          Essa diferença precisa aparecer no texto. Você pode valorizar a experiência sem fingir que houve carteira assinada, contrato ou estrutura de empresa quando isso não existiu.
        </p>
        <p>
          Também é importante não confundir informal com irrelevante. A ausência de registro não apaga a responsabilidade assumida, mas muda o modo de comprovar. Por isso, o currículo deve ser cuidadoso com palavras como funcionário, empresa, cargo e comprovado quando esses elementos não existiram formalmente.
        </p>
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
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Exemplos de manutenção, entregas e vendas</h2>
        <BlogExampleBox title="Manutenção">
          <p className="font-semibold text-foreground">Serviços informais de manutenção residencial | [cidade/UF] | 2023 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio em pequenos reparos residenciais, troca de peças simples e organização de ferramentas.</li>
            <li>Atendimento sob demanda para moradores da região, com orientação do responsável pelo serviço quando necessário.</li>
            <li>Limpeza do local após o reparo e comunicação sobre materiais pendentes.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Vendas e entregas">
          <p className="font-semibold text-foreground">Trabalho informal em vendas e entregas locais | [cidade/UF] | [ano] - [ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes por WhatsApp, separação de pedidos e apoio em entregas no bairro.</li>
            <li>Conferência simples de produtos, recebimentos e horários combinados com clientes.</li>
            <li>Comunicação direta para confirmar endereço, disponibilidade e eventuais trocas.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Exemplos de limpeza, cuidado e comércio familiar</h2>
        <BlogExampleBox title="Limpeza e cuidado de pessoas">
          <ul className="list-disc space-y-3 pl-6">
            <li><strong className="text-foreground">Limpeza:</strong> Serviços semanais de limpeza residencial em [região], com organização de cômodos, higienização básica e cumprimento de horários combinados com clientes.</li>
            <li><strong className="text-foreground">Cuidado:</strong> Apoio informal no cuidado de pessoa idosa em ambiente familiar, com acompanhamento de rotina, preparo simples de refeições e comunicação com familiares responsáveis.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Apoio em comércio familiar">
          <p className="font-semibold text-foreground">Apoio em comércio familiar | [cidade/UF] | finais de semana em [ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes no balcão, reposição de produtos e organização de prateleiras.</li>
            <li>Apoio em controle simples de pedidos, embalagem e limpeza do espaço de atendimento.</li>
            <li>Contato com fornecedores ou entregadores apenas quando solicitado pelo responsável.</li>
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
          Datas aproximadas são aceitáveis quando você não tem registro exato, desde que sejam honestas. Use ano, semestre ou mês aproximado. A frequência evita exagero: &ldquo;finais de semana&rdquo;, &ldquo;duas vezes por semana&rdquo;, &ldquo;sob demanda&rdquo; ou &ldquo;durante férias escolares&rdquo; dizem muito.
        </p>
        <p>
          Não aumente a carga para parecer mais forte. Um trabalho semanal pode demonstrar pontualidade, atendimento e confiança. Ele só não deve ser descrito como rotina diária se não foi.
        </p>
        <p>
          Se você não lembra o mês, escreva algo como &ldquo;2024&rdquo;, &ldquo;primeiro semestre de 2025&rdquo; ou &ldquo;finais de semana entre 2023 e 2024&rdquo;. Esse tipo de precisão honesta é melhor do que colocar datas inventadas que podem gerar contradição depois.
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
          Trabalho informal bem descrito não precisa pedir desculpa. Ele precisa ser legível, verdadeiro e conectado ao cargo. Se a dúvida principal for uma pausa sem trabalho, leia também o guia de <BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">como explicar lacuna no currículo</BlogInlineLink>. Se a atuação foi independente e recorrente, o guia de <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink> pode ser mais adequado.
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
          Para transformar essas informações em uma versão alinhada à vaga, use o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink>: cole a vaga, envie seu currículo e revise uma adaptação antes de decidir.
        </p>
      </section>
    </div>
  );
}
