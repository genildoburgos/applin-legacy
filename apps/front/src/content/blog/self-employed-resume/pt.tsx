import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoColocarTrabalhoAutonomoNoCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Resposta direta</h2>
        <p>
          Para saber <strong>como colocar trabalho autônomo no currículo</strong>, trate a atividade como uma experiência profissional independente: informe título, período, serviços, tipos de clientes, escopo, ferramentas e resultados verdadeiros. O ponto principal é mostrar valor profissional sem apresentar a atuação como emprego com vínculo.
        </p>
        <p>
          Trabalho autônomo é comum em áreas como elétrica, manutenção, vendas, transporte, beleza, tecnologia, construção e serviços gerais. Ele pode fortalecer o currículo quando mostra responsabilidade real, atendimento, entrega e conhecimento prático.
        </p>
        <p>
          A dúvida de quem escreve &ldquo;trabalhei por conta própria currículo&rdquo; costuma ser o medo de parecer informal demais. O caminho não é esconder a autonomia, mas traduzi-la para linguagem profissional: serviço, rotina, cliente, ferramenta, prazo, atendimento, orçamento e responsabilidade. Esses elementos mostram maturidade sem depender de um cargo registrado.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Autônomo não é o mesmo que emprego formal</h2>
        <p>
          No currículo, a diferença precisa ficar visível. Emprego formal costuma ter empresa contratante, cargo e vínculo registrado. Trabalho autônomo é uma atuação por conta própria, com clientes, demandas, prestação de serviço e autonomia na organização do trabalho.
        </p>
        <p>
          O Gov.br define MEI como pessoa que trabalha como pequeno empresário ou pequena empresária individual ao se formalizar. Isso ajuda quando você tem CNPJ, mas não significa que todo autônomo seja MEI. Não coloque &ldquo;MEI&rdquo; se você nunca se formalizou.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como definir o título profissional e o período do autônomo</h2>
        <p>
          Se a atividade tem relação com a vaga, coloque em &ldquo;Experiência Profissional&rdquo;. Se foi paralela, curta ou complementar, pode entrar em &ldquo;Projetos&rdquo;, &ldquo;Experiência adicional&rdquo; ou &ldquo;Atuação autônoma&rdquo;. A seção deve ajudar o recrutador a entender rapidamente o que você fazia.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Atuação principal",
              recommended: "Experiência Profissional: Técnico de manutenção autônomo | [cidade/UF] | [ano] - atual.",
              avoid: "Empresa própria sem nome, sem serviço e sem período.",
            },
            {
              label: "Atuação paralela",
              recommended: "Experiência adicional: Vendas autônomas de [produto] para clientes recorrentes em [região].",
              avoid: "Bicos diversos para complementar renda.",
            },
            {
              label: "MEI formalizado",
              recommended: "Prestador de serviços MEI em [área], quando a formalização realmente existiu.",
              avoid: "Usar MEI como sinônimo de qualquer trabalho por conta própria.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como detalhar serviços prestados e tipos de clientes</h2>
        <p>
          Uma boa entrada de autônomo responde a seis perguntas: qual era o serviço, por quanto tempo, para quem, em qual contexto, com quais ferramentas e com que evidências. Não precisa ter nome fantasia nem faturamento.
        </p>
        <p>
          Se você prestava vários serviços, escolha os mais próximos da vaga. Um motorista que também fazia pequenos reparos não precisa misturar tudo se está tentando vaga de motorista entregador. Um eletricista que também vendia materiais pode citar atendimento e orçamento apenas se isso ajudar a vaga. Relevância vale mais que volume.
        </p>
        <BlogExampleBox title="Modelo editável">
          <p className="font-semibold text-foreground">[Título profissional] autônomo | [cidade/UF] | [mês/ano] - [mês/ano ou atual]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Prestação de serviços de [tipo de serviço] para [tipo de cliente], com atendimento em [ambiente/região].</li>
            <li>Execução de [responsabilidade principal], usando [ferramenta/processo realmente utilizado].</li>
            <li>Organização de orçamento, agendamento, compra ou separação de materiais e orientação ao cliente quando aplicável.</li>
            <li>Resultado comprovável: [resultado real], quando houver evidência ou referência.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Exemplos próximos do dia a dia</h2>
        <BlogExampleBox title="Eletricista autônomo">
          <p className="font-semibold text-foreground">Eletricista autônomo | Recife/PE | 2023 - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a serviços residenciais e pequenos comércios, incluindo troca de tomadas, iluminação e ajustes em quadros simples.</li>
            <li>Uso de multímetro, ferramentas manuais e checklist de teste ao finalizar o serviço.</li>
            <li>Organização de orçamento prévio, orientação sobre materiais e agendamento direto com clientes.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="Vendedor por conta própria">
          <p className="font-semibold text-foreground">Vendedor autônomo | [cidade/UF] | [ano] - [ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Venda direta de [produto] para clientes de bairro e contatos recorrentes, com controle de pedidos e entregas.</li>
            <li>Atendimento por WhatsApp, negociação de condições e registro manual de pagamentos recebidos.</li>
            <li>Separação de produtos, conferência de estoque disponível e acompanhamento pós-venda quando solicitado.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Antes e depois com os mesmos fatos</h2>
        <p>
          Fatos do exemplo: Marcos trabalhou por conta própria como técnico de manutenção entre 2022 e 2024, atendendo residências e pequenos comércios, usando ferramentas manuais e multímetro, com agendamento por WhatsApp. Nenhum número de clientes foi informado.
        </p>
        <BlogExampleBox title="Versão fraca e versão melhor">
          <p className="font-semibold text-foreground">Fraca:</p>
          <p><em>Trabalhei por conta própria fazendo manutenção e atendendo clientes. Sou responsável, pontual e tenho experiência na área.</em></p>
          <p className="font-semibold text-foreground">Melhor:</p>
          <p><em>Técnico de manutenção autônomo | 2022 - 2024. Atendimento a residências e pequenos comércios, com diagnóstico de falhas, reparos simples, uso de ferramentas manuais e multímetro, além de agendamento direto com clientes por WhatsApp.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Ferramentas utilizadas e resultados comprováveis</h2>
        <p>
          Tipos de clientes costumam ser mais seguros que nomes. Escreva &ldquo;residências&rdquo;, &ldquo;pequenos comércios&rdquo;, &ldquo;oficinas&rdquo;, &ldquo;clientes de bairro&rdquo; ou &ldquo;motoristas de aplicativo&rdquo; quando isso for verdadeiro. Só cite cliente nominal com autorização.
        </p>
        <p>
          Ferramentas também precisam ser reais. Um motorista pode citar aplicativo de rotas, controle de entregas e atendimento ao cliente. Um prestador de manutenção pode citar multímetro, ferramentas manuais, planilha de orçamento ou ordem de serviço. Resultado só entra se você consegue explicar de onde veio.
        </p>
        <p>
          Quando não houver resultado numérico, use evidência operacional. Por exemplo: atendimento com orçamento prévio, registro de pedidos, teste final do serviço, conferência de entrega, organização de agenda ou retorno ao cliente. Isso é mais forte do que escrever &ldquo;excelente desempenho&rdquo; sem demonstrar o que foi feito.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Referências profissionais e comprovação de serviços</h2>
        <p>
          Referências ajudam, mas precisam ser legítimas. Não coloque telefone de cliente sem autorização. Uma alternativa é escrever &ldquo;referências disponíveis mediante solicitação&rdquo; e preparar previamente quem pode confirmar o serviço.
        </p>
        <BlogChecklist
          items={[
            "Cliente recorrente que autorizou ser referência.",
            "Fotos de antes e depois quando o serviço permite e não expõe dados privados.",
            "Portfólio simples com descrição do escopo realizado.",
            "Notas, recibos, contratos ou conversas profissionais quando existirem.",
            "Explicação técnica consistente do problema, solução e ferramenta usada.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Adaptação da experiência autônoma para vaga formal</h2>
        <p>
          Ao disputar uma vaga formal, traduza a autonomia para rotinas valorizadas pela empresa: atendimento, organização, prazo, comunicação, segurança, registro de atividades, negociação e solução de problemas. Não tente parecer funcionário de uma empresa que não existiu.
        </p>
        <p>
          Também vale ajustar o título. &ldquo;Prestador de serviço em manutenção&rdquo; pode conversar melhor com uma vaga operacional do que &ldquo;empreendedor&rdquo;, se a maior parte do trabalho era execução técnica. &ldquo;Vendedor autônomo&rdquo; pode ser mais claro que &ldquo;consultor comercial independente&rdquo; quando o público atendido era venda direta simples.
        </p>
        <BlogExampleBox title="Adaptação para vaga de manutenção">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p><em>Atendimento a chamados, manutenção preventiva e corretiva, organização de ferramentas e comunicação com clientes internos.</em></p>
          <p className="font-semibold text-foreground">Currículo pode dizer, se for verdadeiro:</p>
          <p><em>Atuação autônoma em manutenção residencial e comercial, com agendamento de chamados, diagnóstico, reparos corretivos, organização de ferramentas e comunicação direta com clientes sobre materiais e prazos.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Erros comuns ao descrever trabalho autônomo</h2>
        <BlogChecklist
          items={[
            "Inventar nome de empresa, faturamento, número de clientes ou volume de atendimentos.",
            "Chamar atuação autônoma de cargo CLT.",
            "Dizer MEI quando não houve formalização.",
            "Listar serviços genéricos sem período, contexto ou ferramenta.",
            "Expor dados confidenciais de clientes.",
            "Usar resultados como aumento de vendas ou economia sem comprovação.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Checklist do currículo autônomo</h2>
        <p>
          Antes de enviar, veja se a experiência autônoma está clara para alguém que não conhece sua rotina. O recrutador precisa entender o serviço, não adivinhar.
        </p>
        <BlogChecklist
          items={[
            "O título profissional descreve o serviço principal?",
            "O período está verdadeiro e fácil de ler?",
            "Os clientes aparecem por tipo, sem dados confidenciais?",
            "As ferramentas citadas foram realmente usadas?",
            "Resultados e volume só aparecem quando são comprováveis?",
            "A experiência conversa com a vaga desejada?",
          ]}
        />
        <p>
          Se quiser revisar a experiência contra uma vaga real, use o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink>: cole a descrição da vaga, envie seu currículo e compare uma versão adaptada antes de decidir baixar.
        </p>
      </section>
    </div>
  );
}
