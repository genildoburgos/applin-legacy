import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaVoltarAoMercadoDeTrabalhoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como montar o currículo depois de anos parado
        </h2>
        <p>
          Um <strong>currículo para voltar ao mercado de trabalho</strong> deve mostrar experiência anterior relevante, atualização recente e disponibilidade para a função atual. A pausa não precisa dominar o documento. Ela pode ser explicada com honestidade e sobriedade, sem exposição íntima e sem preencher datas com cargos inventados.
        </p>
        <p>
          A maior dificuldade costuma ser equilibrar duas coisas: não esconder o intervalo e não transformar o currículo inteiro em justificativa. Quem lê precisa entender o que você sabe fazer, o que fez para se preparar para voltar e qual vaga faz sentido agora.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Primeiro defina o cargo de retorno
        </h2>
        <p>
          Antes de editar o currículo, escolha uma direção. Voltar como auxiliar administrativo, vendedor, cuidador, recepcionista, operador, professor, técnico ou analista exige evidências diferentes. Sem um cargo-alvo, o currículo vira uma mistura de passado, pausa e vontade de recomeçar.
        </p>
        <BlogChecklist
          items={[
            "Qual cargo você quer buscar primeiro?",
            "A vaga pede experiência formal, curso, certificado ou disponibilidade?",
            "Que parte da sua experiência anterior conversa com essa vaga?",
            "O que você fez durante a pausa que pode ser relevante?",
            "Que informação pessoal não precisa aparecer no currículo?",
          ]}
        />
        <p>
          Escolher um cargo de retorno não prende você para sempre. É apenas uma forma de deixar o primeiro currículo mais forte. Depois, você pode criar versões diferentes para áreas próximas, como atendimento, administrativo, vendas e recepção, desde que cada versão use experiências verdadeiras.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Onde colocar a pausa no currículo
        </h2>
        <p>
          Nem toda pausa precisa de uma seção grande. Se o intervalo é curto ou fácil de entender pela ordem das datas, talvez baste deixar o histórico claro (veja também nosso guia sobre <BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">como explicar lacuna no currículo</BlogInlineLink>). Se foram anos sem emprego formal, uma linha objetiva pode reduzir dúvidas e abrir espaço para cursos, trabalho autônomo, cuidado familiar, voluntariado ou projetos.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Pausa com cursos",
              recommended: "2022 - 2025 | Período dedicado a atualização profissional em atendimento, informática e rotinas administrativas.",
              avoid: "Inventar cargo em empresa que não existiu para cobrir o período.",
            },
            {
              label: "Cuidado familiar",
              recommended: "2021 - 2024 | Pausa profissional para cuidado familiar, com retorno planejado ao mercado em funções de atendimento e organização.",
              avoid: "Explicar detalhes íntimos de saúde ou família no currículo.",
            },
            {
              label: "Trabalho informal",
              recommended: "2020 - 2025 | Atuação autônoma em serviços de costura e ajustes, com atendimento a clientes, controle de pedidos e prazos.",
              avoid: "Deixar trabalho real fora do currículo por não ter carteira assinada.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Resumo profissional para quem está retornando
        </h2>
        <p>
          O resumo deve apontar para o futuro imediato: função buscada, experiência útil, atualização e disponibilidade. Evite começar pedindo compreensão pela pausa. Também evite prometer energia, juventude ou dedicação como substituto de evidências.
        </p>
        <BlogExampleBox title="Modelo editável de resumo">
          <p>
            Profissional com experiência em [área anterior] e atuação em [atividades principais]. Após período dedicado a [curso, cuidado familiar, projeto, trabalho autônomo ou atualização], busco retorno em [cargo desejado]. Tenho vivência com [ferramentas, atendimento, operação, organização ou rotina da vaga].
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Resumo ruim e versão melhor com os mesmos fatos">
          <p className="font-semibold text-foreground">Ruim e frágil:</p>
          <p>
            <em>Estou há alguns anos sem trabalhar porque precisei cuidar da família. Preciso muito de uma oportunidade e aprendo rápido.</em>
          </p>
          <p className="font-semibold text-foreground">Melhor, com os mesmos fatos:</p>
          <p>
            <em>Profissional com experiência em atendimento e rotinas administrativas, retornando ao mercado após período dedicado ao cuidado familiar. Busco vaga de atendimento ou apoio administrativo, com disponibilidade para aprender processos internos, organizar documentos e acompanhar solicitações de clientes.</em>
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Experiência anterior ainda importa
        </h2>
        <p>
          Mesmo que tenha passado tempo, sua experiência anterior pode continuar valiosa. O segredo é ligar essa experiência à vaga atual. Quem trabalhou em loja pode destacar atendimento, caixa, organização, estoque e metas. Quem atuou em escritório pode mostrar documentos, planilhas, agenda, fornecedores e sistemas.
        </p>
        <BlogExampleBox title="Experiência anterior adaptada ao retorno">
          <p className="font-semibold text-foreground">Auxiliar Administrativo | Empresa X | 2014 - 2019</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organização de arquivos, cadastros e documentos usados por equipe interna.</li>
            <li>Atendimento telefônico e presencial, com registro de solicitações e encaminhamento a responsáveis.</li>
            <li>Apoio a planilhas de controle, conferência de informações e acompanhamento de pendências.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Se a experiência anterior parece distante da vaga, procure habilidades transferíveis. Uma pessoa que cuidou de loja pode ter prática com atendimento, organização, caixa, estoque e solução de problemas. Uma pessoa que trabalhou em cozinha pode mostrar rotina, higiene, preparo, velocidade, compras e trabalho em equipe.
        </p>
        <BlogExampleBox title="Exemplo de habilidade transferível">
          <p className="font-semibold text-foreground">Experiência anterior: comércio</p>
          <p>
            Atendimento a clientes, organização de produtos, reposição, controle simples de estoque e apoio ao caixa.
          </p>
          <p className="font-semibold text-foreground">Aplicação para vaga de recepção:</p>
          <p>
            Atendimento presencial, organização de informações, registro de solicitações e comunicação com diferentes públicos.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cursos e atualização devem aparecer cedo
        </h2>
        <p>
          Para quem ficou fora do emprego formal, cursos recentes ajudam a mostrar movimento. Eles não precisam substituir experiência, mas podem sinalizar que você revisou conhecimentos, aprendeu ferramentas ou se preparou para uma área. Coloque cursos verdadeiros, com instituição e ano.
        </p>
        <BlogChecklist
          items={[
            "Informática básica, Excel, atendimento, vendas, gestão, segurança ou curso técnico ligado à vaga.",
            "Cursos gratuitos ou online, desde que sejam reais e relevantes.",
            "Certificados obrigatórios da área, como normas, licenças ou formação técnica.",
            "Projetos práticos feitos durante o curso, quando ajudarem a vaga.",
            "Nível real de domínio, sem transformar curso introdutório em experiência avançada.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Trabalho informal, autônomo e voluntário
        </h2>
        <p>
          Trabalho sem carteira assinada pode entrar quando for verdadeiro. Muitas pessoas mantêm atividades importantes durante uma pausa. Para aprender a detalhar essas experiências, consulte nossos guias específicos sobre <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink> e <BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">trabalho informal</BlogInlineLink>. Exemplos comuns incluem vendas por conta própria, cuidado remunerado, aulas particulares, costura, reparos, apoio a negócio familiar, voluntariado, organização de eventos ou serviços para vizinhos e clientes.
        </p>
        <BlogExampleBox title="Modelo para experiência informal">
          <p className="font-semibold text-foreground">Atuação autônoma em [atividade] | [cidade/UF] | [ano] - [ano]</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Atendimento a clientes para [tipo de serviço], combinando prazos, valores e entrega.</li>
            <li>Organização de pedidos, materiais, agenda ou pagamentos relacionados à atividade.</li>
            <li>Comunicação com clientes por telefone, WhatsApp ou presencialmente para acompanhamento do serviço.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que explicar e o que deixar para entrevista
        </h2>
        <p>
          O currículo não é diário pessoal. Ele pode dizer que houve pausa para cuidado familiar, saúde, estudos, mudança de cidade, projeto pessoal ou trabalho autônomo, mas não precisa detalhar diagnóstico, conflitos, nomes de familiares ou dificuldades financeiras. Guarde explicações mais humanas para a entrevista, se perguntarem.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Saúde",
              recommended: "Pausa profissional por motivo de saúde, com retorno ao mercado em 2026 e disponibilidade para atuação em [área].",
              avoid: "Descrever tratamentos, laudos ou detalhes médicos.",
            },
            {
              label: "Família",
              recommended: "Período dedicado a cuidado familiar, mantendo atualização em [curso/ferramenta].",
              avoid: "Transformar o currículo em uma justificativa longa.",
            },
            {
              label: "Estudo",
              recommended: "Período dedicado a formação em [curso], com foco de retorno para [área].",
              avoid: "Listar cursos sem relação só para preencher espaço.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formato do currículo de retorno
        </h2>
        <p>
          Um formato combinado costuma funcionar bem: resumo no topo, habilidades relevantes, cursos recentes e histórico profissional em ordem clara. Um currículo totalmente funcional, sem datas, pode parecer confuso. Transparência ajuda mais do que tentar esconder a linha do tempo.
        </p>
        <BlogChecklist
          items={[
            "Cabeçalho limpo com contato atualizado.",
            "Resumo profissional voltado para a função de retorno.",
            "Habilidades verdadeiras relacionadas à vaga.",
            "Cursos recentes antes ou depois da experiência, conforme relevância.",
            "Histórico profissional com períodos coerentes.",
            "Pausa explicada em uma linha quando necessário.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros comuns ao voltar a procurar emprego
        </h2>
        <p>
          O erro mais perigoso é inventar. Alterar datas, criar cargo falso ou aumentar responsabilidades pode prejudicar sua credibilidade. Outro erro comum é pedir desculpas o tempo todo pela pausa, como se ela anulasse sua experiência. O currículo precisa ser honesto e profissional.
        </p>
        <BlogChecklist
          items={[
            "Esconder a pausa apagando datas importantes.",
            "Colocar objetivo genérico para qualquer vaga.",
            "Expor detalhes pessoais que não ajudam a contratação.",
            "Ignorar trabalho informal verdadeiro.",
            "Listar cursos sem instituição, ano ou relação com a vaga.",
            "Enviar o mesmo currículo para funções muito diferentes.",
          ]}
        />
        <p>
          Outro erro é enviar o currículo antigo sem atualizar linguagem, telefone, e-mail, cidade, cursos e objetivo. Um documento feito anos atrás pode até ter boas experiências, mas passar a impressão de abandono. Atualizar cabeçalho, resumo e cursos já muda bastante a leitura.
        </p>
        <BlogExampleBox title="Pequena atualização que muda o tom">
          <p className="font-semibold text-foreground">Antes:</p>
          <p><em>Objetivo: trabalhar em qualquer área disponível.</em></p>
          <p className="font-semibold text-foreground">Depois:</p>
          <p><em>Objetivo: atuar em atendimento, recepção ou apoio administrativo, com foco em organização de informações, contato com clientes e acompanhamento de solicitações.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de enviar
        </h2>
        <p>
          Antes de enviar, confira se o currículo responde à vaga atual. Se você também está mudando de área, leia o guia de <BlogInlineLink href="/blog/curriculo-para-transicao-de-carreira">currículo para transição de carreira</BlogInlineLink>. Se a base do documento ainda está desorganizada, comece pelo <BlogInlineLink href="/blog/como-fazer-curriculo-simples-e-profissional">currículo simples e profissional</BlogInlineLink>.
        </p>
        <BlogChecklist
          items={[
            "A função de retorno aparece claramente no resumo?",
            "A experiência anterior foi conectada às tarefas da vaga?",
            "A pausa está explicada de forma breve, se necessário?",
            "Cursos e atividades recentes mostram atualização verdadeira?",
            "Trabalho informal, voluntário ou autônomo relevante foi incluído?",
            "O texto evita desculpas, exageros e dados íntimos?",
          ]}
        />
        <p>
          Para revisar uma vaga real, você pode usar o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink>: cole a descrição da vaga, envie seu currículo e veja uma versão adaptada para conferir antes de decidir.
        </p>
      </section>
    </div>
  );
}
