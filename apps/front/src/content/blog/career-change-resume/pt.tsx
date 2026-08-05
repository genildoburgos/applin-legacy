import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaTransicaoDeCarreiraContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O desafio do currículo para transição de carreira
        </h2>
        <p>
          Um <strong>currículo para transição de carreira</strong> precisa fazer uma ponte lógica e clara entre o que você já realizou no passado e o que você pretende e está capacitado a fazer agora. O erro mais prejudicial que um candidato em transição comete é tentar apagar ou esconder toda a trajetória anterior. Fazer isso cria um perfil profissional que aparenta ser raso e sem bagagem, jogando fora valiosas evidências de liderança, comunicação interpessoal, negociação, resolução de conflitos ou gestão de processos.
        </p>
        <p>
          O segredo para atrair entrevistas na nova área é saber traduzir suas conquistas anteriores para o vocabulário técnico do novo setor, declarando de forma transparente e honesta a transição. Recrutadores valorizam profissionais em transição quando percebem coerência técnica: formação ou cursos recentes na área pretendida, projetos práticos simulados, identificação de habilidades transferíveis e um objetivo bem posicionado.
        </p>
        <p>
          Para uma página de conversão focada nesse cenário, veja <BlogInlineLink href="/curriculo-transicao-de-carreira">currículo para transição de carreira</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que são habilidades transferíveis e como destacá-las
        </h2>
        <p>
          Habilidades transferíveis são competências comportamentais e operacionais desenvolvidas em um setor que mantêm alto valor utilitário em outro. Elas não eliminam a necessidade de você adquirir o conhecimento técnico básico do novo cargo, mas atestam ao recrutador que você entra na vaga com inteligência corporativa e maturidade.
        </p>
        <BlogChecklist
          items={[
            <span key="analise"><strong className="text-foreground">Análise e Solução de Problemas:</strong> Interpretação de relatórios, identificação de falhas em fluxos de trabalho e formulação de soluções estruturadas.</span>,
            <span key="comunicacao"><strong className="text-foreground">Comunicação & Interface:</strong> Atendimento direto a clientes críticos, facilitação de alinhamentos, negociação comercial e redação profissional de relatórios.</span>,
            <span key="operacao"><strong className="text-foreground">Operação & Processos:</strong> Controle e otimização de fluxos operacionais, monitoramento de prazos rigorosos e escrita de documentação interna.</span>,
            <span key="lideranca"><strong className="text-foreground">Liderança Indireta & Colaboração:</strong> Coordenação informal de equipes, delegação de tarefas de apoio e alinhamento de metas coletivas.</span>,
            <span key="tecnologia"><strong className="text-foreground">Uso de Tecnologias de Negócio:</strong> Domínio de planilhas complexas, operação de sistemas de CRM ou ERP, ferramentas de Business Intelligence (BI) e metodologias ágeis.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como estruturar o Objetivo Profissional na transição (Com 3 Modelos)
        </h2>
        <p>
          Seu objetivo profissional deve declarar com clareza o cargo de destino e a especialidade que você está construindo, sem justificar longamente a transição (isso deve ser feito no resumo). Veja três exemplos de modelos direcionados:
        </p>
        <BlogExampleBox title="Modelos de objetivo profissional para transição">
          <ul className="list-disc space-y-3 pl-6">
            <li><strong>Transição de Professor para Treinamento Corporativo (T&D):</strong> {"\"Objetivo: Analista de Treinamento e Desenvolvimento | Foco em facilitação de turmas, planejamento instrucional e criação de materiais educacionais.\""}</li>
            <li><strong>Transição de Vendas de Varejo para Customer Success (CS):</strong> {"\"Objetivo: Analista de Customer Success Júnior | Gestão de relacionamento, onboarding, retenção e operação de ferramentas de CRM.\""}</li>
            <li><strong>Transição de Administrativo para Desenvolvimento de Software:</strong> {"\"Objetivo: Desenvolvedor Front-end Júnior | Stack React, TypeScript, com experiência em automação de rotinas administrativas.\""}</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever o resumo profissional na transição de carreira
        </h2>
        <p>
          O resumo é o cartão de visitas que unifica seu histórico. Ele precisa construir uma narrativa lógica que conecte de onde você vem, o que você já domina que pode ser útil e o que você estudou recentemente para estar pronto para assumir a nova função.
        </p>
        <BlogExampleBox title="Modelo de resumo para transição">
          <p>
            <em>
              Profissional com 6 anos de experiência em atendimento ao cliente de alta complexidade e operação comercial, em transição consolidada para a área de Customer Success. Sólida vivência com controle de fluxos em sistemas CRM, mapeamento de jornadas, mediação de conflitos e análise de indicadores de satisfação (NPS). Formação complementar recente em CS Metodologia, processos de onboarding de clientes e métricas de retenção.
            </em>
          </p>
        </BlogExampleBox>
        <BlogComparisonTable
          rows={[
            {
              label: "Resumo Fraco",
              recommended: "Evite descrições subjetivas de personalidade ou justificativas emocionais de insatisfação com a antiga carreira.",
              avoid: "Profissional esforçado buscando novos desafios em qualquer área disponível para recomeçar minha vida profissional e aprender novas atividades.",
            },
            {
              label: "Resumo Forte",
              recommended: "Traga fatos, destaque competências técnicas já desenvolvidas e referencie as certificações obtidas na nova área.",
              avoid: "Sempre gostei de tecnologia e resolvi mudar de carreira após fazer um curso de final de semana na internet.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como traduzir experiências antigas sem parecer confuso
        </h2>
        <p>
          A tradução de competências consiste em reescrever suas atividades passadas dando ênfase aos verbos e resultados que têm valor no cargo que você deseja ocupar hoje. Por exemplo, se você trabalhou na área administrativa e quer ir para dados, foque em como organizava planilhas e extraía relatórios, e menos no arquivamento físico de papéis.
        </p>
        <BlogExampleBox title="Antes e depois: Atendimento comercial para Customer Success">
          <p className="font-semibold text-foreground">Antes (Foco em tarefas simples):</p>
          <p><em>Realizava vendas presenciais de eletrônicos no balcão e registrava no sistema.</em></p>
          <p className="font-semibold text-foreground">Depois (Foco em competências de Customer Success):</p>
          <p><em>Gestão de relacionamento no pós-venda, identificação de necessidades técnicas dos clientes, indicação da melhor solução e acompanhamento de métricas de conversão de leads no sistema de vendas.</em></p>
        </BlogExampleBox>
        <p>
          <strong>Dica Applin:</strong> Não invente cargos formais na carteira de trabalho. Mantenha o cargo registrado real (ex: Auxiliar Administrativo), mas use a descrição de tarefas para demonstrar a proximidade com as demandas da nova profissão.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que colocar quando ainda não há experiência na nova área
        </h2>
        <p>
          Se a sua carteira de trabalho não exibe a nova ocupação, você precisa suprir essa ausência por meio de seções alternativas no currículo que evidenciem dedicação prática:
        </p>
        <BlogChecklist
          items={[
            "Projetos práticos e estudos de caso construídos durante bootcamps, faculdade ou autoestudo.",
            "Links de portfólios profissionais, contas do GitHub ativas (no caso de tecnologia) ou apresentações estruturadas no Behance/Slides.",
            "Cursos extras de capacitação concluídos (com carga horária, instituição credenciada e ano).",
            "Trabalhos voluntários ou freelancers de menor porte que aplicam as novas competências.",
            "Participação ativa em comunidades do setor, hackathons ou eventos de mentoria.",
          ]}
        />
        <p>
          Se a sua transição é voltada ao mercado de desenvolvimento de software ou tecnologia da informação, complemente a leitura com o nosso guia específico sobre <BlogInlineLink href="/blog/curriculo-para-programador-junior">currículo para programador júnior</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros comuns a serem evitados na mudança de área
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Apagar histórico",
              recommended: "Manter as experiências anteriores, mas resumir atividades menos relevantes e expandir as que possuem competências transferíveis.",
              avoid: "Apagar 10 anos de carreira do documento, deixando uma lacuna que assusta os recrutadores.",
            },
            {
              label: "Tentar simular senioridade",
              recommended: "Assumir a transição e se posicionar para níveis Júnior, demonstrando alta capacidade de adaptação.",
              avoid: "Tentar se vender como sênior com base apenas em cursos teóricos, sendo reprovado nos testes práticos.",
            },
            {
              label: "Currículo sem foco",
              recommended: "Escrever um currículo focado em apenas um objetivo por candidatura.",
              avoid: "Tentar abraçar três profissões diferentes no mesmo currículo (ex: administrativo, marketing e programação).",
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
            "O meu objetivo profissional especifica uma vaga clara condizente com a candidatura?",
            "O resumo profissional faz a conexão lógica entre minha carreira anterior e a nova capacitação?",
            "Os termos e tecnologias da nova profissão constam no texto?",
            "As experiências passadas utilizam verbos de ação adequados à vaga de destino?",
            "Cursos complementares recentes e projetos práticos estão em destaque?",
            "O arquivo final está limpo, sem colunas duplas ou infográficos decorativos que atrapalham leitores automáticos?",
          ]}
        />
        <p>
          Para obter auxílio inteligente na adaptação minuciosa dos termos do currículo com base nas descrições de vagas reais, consulte o guia de <BlogInlineLink href="/blog/como-usar-ia-para-fazer-curriculo">IA para criar currículo sem mentir dados</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
