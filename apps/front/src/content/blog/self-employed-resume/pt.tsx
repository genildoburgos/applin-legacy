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
          Trabalho autônomo é comum em áreas como elétrica, manutenção, vendas, transporte, beleza, tecnologia, construção e serviços gerais. Ele se diferencia do <BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">trabalho informal no currículo</BlogInlineLink> principalmente pelo caráter de prestação de serviços independente ou via MEI, e pode fortalecer muito a sua candidatura quando demonstra responsabilidade, atendimento, entrega e conhecimento prático.
        </p>
        <p>
          A dúvida de quem escreve &ldquo;trabalhei por conta própria currículo&rdquo; costuma ser o medo de parecer informal demais. O caminho não é esconder a autonomia, mas traduzi-la para linguagem profissional: serviço, rotina, cliente, ferramenta, prazo, atendimento, orçamento e responsabilidade. Esses elementos mostram maturidade sem depender de um cargo registrado.
        </p>
        <BlogExampleBox title="Modelo rápido e copiável (Trabalho por conta própria)">
          <p className="font-semibold text-foreground">[Título Profissional] Autônomo | [Cidade/UF] | [Mês/Ano] - [Mês/Ano ou Atual]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Prestação de serviços de [Tipo de Serviço] para [Tipos de Clientes], com atendimento sob demanda na região de [Região].</li>
            <li>Execução de atividades técnicas utilizando [Ferramentas/Equipamentos] e organizando a escala e agenda de trabalho.</li>
            <li>Responsabilidade direta por orçamentos de materiais, contato com clientes e controle simples de entregas.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Autônomo não é o mesmo que emprego formal</h2>
        <p>
          No currículo, a diferença precisa ficar visível. Emprego formal costuma ter empresa contratante, cargo e vínculo registrado. Trabalho autônomo é uma atuação por conta própria, com clientes, demandas, prestação de serviço e autonomia na organização do trabalho.
        </p>
        <p>
          O Gov.br define MEI como pessoa que trabalha como pequeno empresário ou pequena empresária individual ao se formalizar. Isso ajuda quando você tem CNPJ, mas não significa que todo autônomo seja MEI. Não coloque &ldquo;MEI&rdquo; se você nunca se formalizou.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Vínculo CLT",
              recommended: "Empresa registrada, cargo fixo, período exato com mês de entrada e saída.",
              avoid: "Simular registro quando não houve carteira assinada.",
            },
            {
              label: "Autônomo com MEI",
              recommended: "Prestador MEI em [área], quando a formalização existiu de fato.",
              avoid: "Escrever MEI sem ter CNPJ ativo ou histórico de nota fiscal.",
            },
            {
              label: "Autônomo sem MEI",
              recommended: "Prestador de serviço autônomo | [cidade/UF] | [período]. Sem vínculo e sem empresa, mas com clareza de atividade.",
              avoid: "Inventar nome fantasia ou usar sigla ME/LTDA para dar aparência de empresa.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como o ATS lê experiência autônoma</h2>
        <p>
          Sistemas ATS (como Gupy, Kenoby e Pandapé) fazem parsing do campo de experiência buscando: título do cargo, nome da empresa, datas e palavras-chave técnicas. Quando o campo de empresa está vazio ou preenchido com termos vagos, o parser pode ignorar a entrada inteira.
        </p>
        <p>
          Para que a experiência autônoma passe no filtro automático, preencha o campo de empresa com algo legível como &ldquo;Prestador Autônomo&rdquo; ou &ldquo;Trabalhador Independente&rdquo;. Isso dá ao parser um token válido sem inventar empresa. No título, use o termo que aparece na descrição da vaga. Se a vaga pede &ldquo;Técnico de Manutenção&rdquo;, escreva exatamente isso, não &ldquo;profissional multitarefas&rdquo;.
        </p>
        <p>
          O ATS também pontua por palavras-chave nos bullets de descrição. Por isso, escreva ferramentas, certificações e atividades com os mesmos termos do anúncio da vaga. Se a vaga cita &ldquo;manutenção preventiva&rdquo;, não troque por &ldquo;consertos regulares&rdquo;. Se cita &ldquo;atendimento ao cliente&rdquo;, use exatamente essa expressão nas suas responsabilidades.
        </p>
        <BlogChecklist
          items={[
            "Campo empresa preenchido com termo legível (Prestador Autônomo, Trabalhador Independente, [Nome MEI]).",
            "Título do cargo idêntico ou próximo ao da vaga.",
            "Datas no formato mês/ano para evitar ambiguidade de parsing.",
            "Palavras-chave da vaga espelhadas nos bullets de descrição.",
            "Ferramentas escritas com nome completo (ex: multímetro digital, não apenas ferramentas).",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como colocar no currículo que trabalhei por conta própria</h2>
        <p>
          Se a atividade tem relação com a vaga, coloque em &ldquo;Experiência Profissional&rdquo;. Se foi paralela, curta ou complementar, pode entrar em &ldquo;Projetos&rdquo;, &ldquo;Experiência adicional&rdquo; ou &ldquo;Atuação autônoma&rdquo;. O importante é que a seção ajude o recrutador a entender rapidamente o que você fazia. Aproveite para conferir nosso guia de <BlogInlineLink href="/blog/como-fazer-curriculo-simples-e-profissional">como fazer currículo simples e profissional</BlogInlineLink> para estruturar os demais campos.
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
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Exemplo de trabalho autônomo no currículo</h2>
        <p>
          Veja a seguir exemplos práticos para perfis profissionais tradicionais. Copie e adapte com as suas ferramentas e clientes reais. Se o seu perfil é específico, aproveite também os guias dedicados: <BlogInlineLink href="/blog/curriculo-para-eletricista">currículo para eletricista</BlogInlineLink>, <BlogInlineLink href="/blog/curriculo-para-motorista">currículo para motorista</BlogInlineLink> e <BlogInlineLink href="/blog/curriculo-para-servicos-gerais">currículo para serviços gerais</BlogInlineLink>.
        </p>
        <BlogExampleBox title="1. Eletricista autônomo">
          <p className="font-semibold text-foreground">Eletricista autônomo | Recife/PE | 2023 - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a serviços residenciais e pequenos comércios, incluindo troca de tomadas, iluminação e ajustes em quadros simples.</li>
            <li>Uso de multímetro, ferramentas manuais e checklist de teste ao finalizar o serviço.</li>
            <li>Organização de orçamento prévio, orientação sobre materiais e agendamento direto com clientes.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="2. Motorista de aplicativo">
          <p className="font-semibold text-foreground">Motorista autônomo de aplicativo | São Paulo/SP | 2022 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Transporte de passageiros por plataformas de aplicativo, com foco em segurança, pontualidade e rota otimizada via GPS.</li>
            <li>Responsável pelo controle de manutenção preventiva do veículo, limpeza e gestão de custos de combustível.</li>
            <li>Atendimento cordial ao cliente, mantendo nota média de avaliação de 4.9 nas plataformas.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="3. Técnico de manutenção autônomo">
          <p className="font-semibold text-foreground">Técnico de manutenção e reparos | Belo Horizonte/MG | 2023 - atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Realização de reparos hidráulicos e de alvenaria em ambientes comerciais e residenciais.</li>
            <li>Utilização de ferramentas elétricas (furadeiras, lixadeiras) e manuais seguindo normas básicas de segurança.</li>
            <li>Planejamento de rotas e prazos de entrega de serviços com reporte direto aos clientes.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="4. Vendedor autônomo">
          <p className="font-semibold text-foreground">Vendedor autônomo | Salvador/BA | 2022 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Venda direta de [produto] para clientes de bairro e contatos recorrentes, com controle de pedidos e entregas.</li>
            <li>Atendimento por WhatsApp, negociação de condições e registro manual de pagamentos recebidos.</li>
            <li>Separação de produtos, conferência de estoque disponível e acompanhamento pós-venda quando solicitado.</li>
          </ul>
        </BlogExampleBox>
        <BlogExampleBox title="5. Auxiliar de serviços gerais autônomo">
          <p className="font-semibold text-foreground">Auxiliar de serviços gerais autônomo | Curitiba/PR | 2021 - 2023</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Prestação de serviços de limpeza e higienização para escritórios e consultórios de pequeno porte.</li>
            <li>Responsável pela seleção e aplicação adequada de produtos de limpeza e descarte correto de resíduos.</li>
            <li>Organização de cronograma de atendimento diário para garantia de cumprimento dos prazos acordados.</li>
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
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Objetivo profissional para quem sai do autônomo</h2>
        <p>
          Quando o autônomo quer migrar para vaga CLT, o campo de objetivo precisa explicar a transição sem se desculpar. O recrutador quer saber o que você busca, não por que está saindo do trabalho por conta própria. Foque na contribuição que pode dar, citando a área e o tipo de atuação.
        </p>
        <BlogExampleBox title="Modelos de objetivo para transição autônomo → CLT">
          <p className="font-semibold text-foreground">Técnico de manutenção:</p>
          <p><em>Atuar em equipe de manutenção predial ou industrial, aplicando experiência prática em reparos elétricos, hidráulicos e de acabamento adquirida em 3 anos de prestação autônoma de serviços.</em></p>
          <p className="font-semibold text-foreground">Motorista:</p>
          <p><em>Busco posição como motorista entregador em operação logística, com experiência prévia em rotas urbanas, controle de entregas e atendimento ao cliente final via aplicativo.</em></p>
          <p className="font-semibold text-foreground">Vendedor:</p>
          <p><em>Contribuir como vendedor interno ou externo em equipe comercial, com vivência em negociação direta, controle de pedidos e relacionamento com clientes recorrentes.</em></p>
        </BlogExampleBox>
        <p>
          Evite objetivos genéricos como &ldquo;busco novos desafios&rdquo; ou &ldquo;crescer profissionalmente&rdquo;. Cite a área, o tipo de rotina e o diferencial que a experiência autônoma trouxe. Se precisar de orientação para montar o currículo completo, veja nosso guia de <BlogInlineLink href="/blog/como-fazer-curriculo-simples-e-profissional">currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Erros comuns ao descrever trabalho autônomo</h2>
        <p>
          <strong>Dica do Applin:</strong> Um erro frequente de quem trabalhou por conta própria é criar um nome fantasia fictício no campo de empresa (ex: &ldquo;Marcos Reparos ME&rdquo; quando não havia CNPJ ou empresa registrada). O ideal analisado pelo nosso sistema é usar termos transparentes como &ldquo;Prestador de Serviço Autônomo&rdquo; ou &ldquo;Trabalhador Independente&rdquo; no campo de empresa. Isso transmite profissionalismo e integridade imediata.
        </p>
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
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Palavras-chave que conectam autonomia a vagas formais</h2>
        <p>
          Muitos autônomos descrevem o trabalho com termos do dia a dia, mas a vaga usa vocabulário corporativo. A tabela abaixo mostra como traduzir atividades reais de quem trabalhou por conta própria para palavras-chave que aparecem em anúncios de emprego. Use as da coluna direita nos bullets do currículo quando forem verdadeiras para a sua experiência.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Atendimento",
              recommended: "Atendimento ao cliente, suporte ao usuário, pós-venda, SAC.",
              avoid: "Falar com as pessoas, lidar com o público.",
            },
            {
              label: "Organização",
              recommended: "Controle de agenda, gestão de demandas, planejamento de rotas.",
              avoid: "Me organizo bem, sou pontual.",
            },
            {
              label: "Vendas",
              recommended: "Prospecção, negociação, fechamento, follow-up, controle de pedidos.",
              avoid: "Vendo coisas, faço dinheiro com vendas.",
            },
            {
              label: "Execução técnica",
              recommended: "Manutenção preventiva, manutenção corretiva, diagnóstico de falhas, inspeção.",
              avoid: "Conserto, reparo geral, faço de tudo.",
            },
            {
              label: "Logística",
              recommended: "Roteirização, controle de entregas, conferência de carga, last mile.",
              avoid: "Entrego encomendas, faço corridas.",
            },
          ]}
        />
        <p>
          Essa tradução não é mentira. É contextualização. Se você realmente fazia prospecção por WhatsApp, pode chamar de prospecção. Se organizava rota de entregas, pode chamar de roteirização. O limite é a verdade: não use termos que descrevem atividades que você não executou.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Checklist do currículo autônomo</h2>
        <p>
          Antes de enviar, veja se a experiência autônoma está clara para alguém que não conhece sua rotina. O recrutador precisa entender o serviço, não adivinhar. Se entre um período autônomo e outro houve uma pausa, confira também o guia de <BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">como explicar lacuna no currículo</BlogInlineLink>.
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
