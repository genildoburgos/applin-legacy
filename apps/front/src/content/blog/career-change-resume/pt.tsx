import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaTransicaoDeCarreiraContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O desafio do currículo para transição de carreira
        </h2>
        <p>
          Um <strong>currículo para transição de carreira</strong> precisa fazer uma ponte clara entre o que você já fez e o que quer fazer agora. O erro mais comum é tentar esconder toda a trajetória anterior. Isso cria um currículo fraco, porque você perde evidências de maturidade, comunicação, análise, liderança, atendimento, operação ou gestão.
        </p>
        <p>
          O caminho mais forte é traduzir a experiência anterior para o vocabulário da nova área, deixando transparente que você está migrando. Recrutadores entendem transição quando existe coerência: formação recente, projetos, competências transferíveis e objetivo bem definido.
        </p>
        <p>
          Para uma página de conversão focada nesse cenário, veja <BlogInlineLink href="/curriculo-transicao-de-carreira">currículo para transição de carreira</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que são habilidades transferíveis
        </h2>
        <p>
          Habilidades transferíveis são competências úteis em diferentes setores. Elas não substituem conhecimento técnico da nova área, mas ajudam a provar que você não está começando do zero.
        </p>
        <BlogChecklist
          items={[
            <span key="analise"><strong className="text-foreground">Análise:</strong> interpretar dados, identificar problemas, organizar informações e propor melhorias.</span>,
            <span key="comunicacao"><strong className="text-foreground">Comunicação:</strong> atendimento, negociação, treinamento, apresentação e escrita profissional.</span>,
            <span key="operacao"><strong className="text-foreground">Operação:</strong> controle de processos, cumprimento de prazos, documentação e rotina com indicadores.</span>,
            <span key="lideranca"><strong className="text-foreground">Liderança:</strong> coordenação de pessoas, organização de demandas e apoio à tomada de decisão.</span>,
            <span key="tecnologia"><strong className="text-foreground">Tecnologia:</strong> planilhas, sistemas, automações, CRM, BI, ferramentas de produtividade e relatórios.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever o resumo profissional na transição
        </h2>
        <p>
          O resumo deve assumir a transição sem parecer desculpa. Ele precisa conectar passado, novo alvo e evidências recentes de preparação.
        </p>
        <BlogExampleBox title="Modelo de resumo para transição">
          <p>
            <em>
              Profissional com 6 anos de experiência em atendimento ao cliente e operação comercial, em transição para Customer Success. Vivência com CRM, acompanhamento de solicitações, comunicação com clientes e análise de indicadores de satisfação. Formação complementar em CS, métricas de retenção e gestão de relacionamento, com foco em onboarding e expansão de contas.
            </em>
          </p>
        </BlogExampleBox>
        <BlogComparisonTable
          rows={[
            {
              label: "Fraco",
              recommended: "Resumo conecta experiência anterior, nova área e preparação recente.",
              avoid: "Estou buscando uma nova oportunidade para mudar de área e aprender coisas novas.",
            },
            {
              label: "Forte",
              recommended: "Cita área-alvo, competências transferíveis e ferramentas da nova função.",
              avoid: "Profissional dedicado, comunicativo, proativo e em busca de desafios.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como traduzir experiências antigas para a nova vaga
        </h2>
        <p>
          Traduzir não é mentir. É destacar partes da experiência anterior que têm relação com a vaga atual. Um professor migrando para treinamento corporativo pode destacar facilitação, avaliação, planejamento de aulas e criação de material. Uma pessoa de vendas migrando para dados pode destacar relatórios, CRM, indicadores e análise de funil.
        </p>
        <BlogExampleBox title="Antes e depois: vendas para dados">
          <p className="font-semibold text-foreground">Antes:</p>
          <p><em>Atendimento a clientes e venda de produtos da loja.</em></p>
          <p className="font-semibold text-foreground">Depois:</p>
          <p><em>Acompanhamento de vendas semanais em planilhas, análise de produtos com maior saída e apoio à definição de metas da equipe com base em histórico de atendimento e conversão.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que colocar quando ainda não há experiência na nova área
        </h2>
        <BlogChecklist
          items={[
            "Projetos práticos criados durante cursos, bootcamps ou estudos independentes.",
            "Certificações e cursos realmente concluídos, com instituição e ano.",
            "Ferramentas da nova área aplicadas em casos reais ou simulados.",
            "Trabalhos voluntários, freelas pequenos ou projetos internos relacionados ao novo caminho.",
            "Portfólio, GitHub, apresentações, estudos de caso ou relatórios publicados.",
          ]}
        />
        <p>
          Se a transição for para tecnologia, o guia de <BlogInlineLink href="/blog/curriculo-para-programador-junior">currículo para programador júnior</BlogInlineLink> pode complementar a estrutura de projetos.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros comuns na mudança de área
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Apagar histórico",
              recommended: "Manter experiências anteriores e selecionar o que conversa com a nova área.",
              avoid: "Deixar um buraco no currículo para parecer iniciante puro.",
            },
            {
              label: "Prometer senioridade",
              recommended: "Assumir nível de entrada ou transição com evidências de preparação.",
              avoid: "Se vender como especialista sem experiência prática na nova função.",
            },
            {
              label: "Falta de foco",
              recommended: "Escolher uma área-alvo por versão de currículo.",
              avoid: "Enviar o mesmo currículo para RH, dados, marketing e tecnologia ao mesmo tempo.",
            },
            {
              label: "Palavras-chave",
              recommended: "Usar termos da vaga apenas quando existirem em cursos, projetos ou experiências reais.",
              avoid: "Copiar habilidades da descrição da vaga sem base factual.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final para currículo de transição
        </h2>
        <BlogChecklist
          items={[
            "O objetivo aponta uma área clara?",
            "O resumo explica a transição em até 4 linhas?",
            "As experiências antigas foram traduzidas para competências úteis na nova vaga?",
            "Cursos e projetos recentes aparecem antes de informações antigas pouco relevantes?",
            "O currículo contém palavras-chave reais da nova área?",
            "A narrativa é honesta sobre nível, preparação e trajetória?",
          ]}
        />
        <p>
          Para adaptar o texto com cuidado, use também o guia de <BlogInlineLink href="/blog/como-usar-ia-para-fazer-curriculo">IA para currículo sem inventar dados</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
