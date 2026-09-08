import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoResumirMuitaExperienciaNoCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          A regra principal para resumir muita experiência
        </h2>
        <p>
          Para saber <strong>como resumir muita experiência no currículo</strong>, comece pela vaga, não pela sua memória. Detalhe o que prova aderência ao cargo atual, reduza experiências repetidas e agrupe períodos antigos. O currículo não precisa contar tudo; precisa mostrar a parte da trajetória que ajuda a próxima decisão.
        </p>
        <p>
          Isso vale para quem tem 20 ou 30 anos de carreira, passou por muitas empresas, trabalhou muito tempo no mesmo lugar ou acumulou funções diferentes. O problema raramente é ter experiência demais. O problema é colocar tudo com o mesmo tamanho, como se uma atividade de 1999 tivesse o mesmo peso de uma responsabilidade de 2025.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Faça um inventário antes de cortar
        </h2>
        <p>
          Cortar direto costuma dar errado. Primeiro, liste cargos, empresas, períodos, atividades, ferramentas, sistemas, clientes, projetos, certificados e responsabilidades. Depois você decide o que entra. Esse inventário pode ficar fora do currículo, como um documento de apoio para adaptar versões futuras.
        </p>
        <BlogChecklist
          items={[
            "Cargos ocupados e períodos reais.",
            "Atividades que se repetiram em vários empregos.",
            "Responsabilidades que aumentaram ao longo do tempo.",
            "Ferramentas, sistemas, máquinas, normas ou métodos usados.",
            "Cursos e formações ainda relevantes.",
            "Resultados verdadeiros que você consegue explicar sem estimativa.",
          ]}
        />
        <p>
          Esse inventário também evita um erro comum: jogar fora experiências antigas que poderiam provar uma habilidade transferível. Um cargo antigo de supervisão, por exemplo, pode explicar liderança mesmo que você hoje esteja buscando uma função técnica. Uma experiência antiga com clientes pode fortalecer candidatura para atendimento, vendas, suporte ou operação.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Use a matriz relevância, recência e prova
        </h2>
        <p>
          Para cada informação, faça três perguntas. Ela é relevante para a vaga? É recente o bastante para mostrar prática atual? Existe prova ou contexto real por trás? Quanto mais respostas positivas, mais espaço essa informação merece.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Alta prioridade",
              recommended: "Atividade recente, exigida pela vaga e ligada a ferramenta, processo, cliente ou responsabilidade real.",
              avoid: "Enterrar essa informação no meio de experiências antigas.",
            },
            {
              label: "Prioridade média",
              recommended: "Experiência antiga, mas ainda útil para explicar especialidade, progressão ou conhecimento técnico.",
              avoid: "Excluir só porque aconteceu há muitos anos.",
            },
            {
              label: "Baixa prioridade",
              recommended: "Atividade repetida, antiga ou sem relação com a vaga, resumida em uma linha ou removida.",
              avoid: "Dar três tópicos para uma tarefa que não influencia a seleção.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Detalhe menos cargos, mas melhor
        </h2>
        <p>
          Um currículo muito longo geralmente tem muitas experiências descritas de forma rasa. É melhor detalhar três cargos relevantes com contexto do que listar oito empregos com os mesmos tópicos. Para cada cargo detalhado, use ação, contexto, ferramenta ou processo e evidência real.
        </p>
        <BlogExampleBox title="Fórmula de tópico editável">
          <p>
            [Verbo de ação] + [atividade] + em [ambiente, área ou tipo de cliente] + usando [ferramenta, sistema ou processo] + para [finalidade observável].
          </p>
          <p>
            Exemplo: Coordenei a conferência de pedidos e notas em operação de distribuição, usando planilhas e sistema interno para apoiar compras, estoque e atendimento a clientes.
          </p>
        </BlogExampleBox>
        <p>
          Se dois cargos tinham praticamente as mesmas atividades, escolha o mais recente ou o mais forte para detalhar. No outro, use uma descrição curta. Isso evita a sensação de repetição e deixa espaço para cursos, ferramentas, resultados confiáveis e competências que a vaga pede.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Agrupe experiências antigas sem apagar a carreira
        </h2>
        <p>
          Quando cargos antigos mostram base profissional, mas não precisam de detalhes, crie uma seção de trajetória anterior. Ela economiza espaço e evita uma lacuna visual enorme. Use cargo, área, período e tipo de responsabilidade, sem transformar cada emprego antigo em um bloco completo.
        </p>
        <BlogExampleBox title="Modelo de agrupamento">
          <p className="font-semibold text-foreground">Experiência anterior em logística e atendimento | 1997 - 2012</p>
          <p>
            Atuação em rotinas de estoque, expedição, atendimento a clientes e apoio administrativo em empresas de comércio e distribuição. Vivência com conferência de pedidos, organização de documentos, contato com fornecedores e suporte a equipes operacionais.
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Modelo para quem ficou muitos anos na mesma empresa">
          <p className="font-semibold text-foreground">Empresa Z | 2001 - 2024</p>
          <ul className="list-disc space-y-1 pl-6">
            <li><strong className="text-foreground">Encarregado de setor | 2016 - 2024:</strong> acompanhamento de rotina, distribuição de tarefas e conferência de processos internos.</li>
            <li><strong className="text-foreground">Assistente operacional | 2008 - 2016:</strong> apoio a atendimento, controles, pedidos e organização de documentos.</li>
            <li><strong className="text-foreground">Auxiliar | 2001 - 2008:</strong> execução de atividades de apoio em operação e atendimento interno.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Antes e depois: currículo longo demais
        </h2>
        <p>
          O exemplo abaixo mantém os mesmos fatos, mas troca uma descrição genérica por uma versão mais útil. A versão melhor não inventa cargo, número, resultado ou responsabilidade. Ela apenas organiza a experiência com foco.
        </p>
        <BlogExampleBox title="Mesmos fatos, redação melhor">
          <p className="font-semibold text-foreground">Ruim e comprido:</p>
          <p>
            <em>Trabalhei em várias empresas na área administrativa, fazendo atendimento, arquivo, controle, planilhas, compras, vendas, estoque, cobrança, emissão de documentos, apoio geral e outras atividades quando necessário.</em>
          </p>
          <p className="font-semibold text-foreground">Melhor e mais específico:</p>
          <p>
            <em>Experiência administrativa em atendimento, organização de documentos, controle de planilhas e apoio a rotinas de compras, estoque e cobrança. Atuação em empresas de comércio e serviços, com contato direto com clientes, fornecedores e equipes internas.</em>
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como decidir quantos tópicos usar por experiência
        </h2>
        <p>
          Não existe número universal, mas existe bom senso editorial. O cargo mais alinhado à vaga pode ter quatro ou cinco tópicos. Um cargo secundário pode ter dois. Uma experiência antiga agrupada pode ficar em parágrafo curto. O tamanho deve seguir a importância daquela experiência para a vaga.
        </p>
        <BlogChecklist
          items={[
            "Use mais tópicos no cargo recente ou mais parecido com a vaga.",
            "Corte tarefas que aparecem repetidas em três empregos diferentes.",
            "Troque listas enormes por blocos de competência consolidada.",
            "Deixe formação e cursos ocuparem espaço quando forem requisito.",
            "Não mantenha detalhes antigos apenas por apego ou hábito.",
          ]}
        />
        <p>
          Uma boa revisão é imprimir ou visualizar o currículo em PDF e olhar só os títulos dos cargos e os primeiros tópicos. Se a leitura ainda não mostra uma direção clara, o problema não é falta de experiência; é falta de hierarquia. Reordene o peso de cada bloco antes de cortar mais texto.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Resultados são úteis, mas não invente números
        </h2>
        <p>
          Resultados ajudam quando são verdadeiros. Se você tem dados confiáveis, use. Se não tem, descreva escopo, rotina, volume aproximado apenas quando for honesto, tipo de cliente, ferramenta usada, responsabilidade assumida ou processo melhorado. Um currículo forte não precisa fabricar porcentagens.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Com dado confiável",
              recommended: "Reduzi retrabalho em conferências de pedido após padronizar checklist usado pela equipe.",
              avoid: "Aumentei a eficiência em 90% sem registro ou base de comparação.",
            },
            {
              label: "Sem número",
              recommended: "Padronizei checklist de conferência para reduzir erros recorrentes em pedidos e notas.",
              avoid: "Fui responsável por grandes resultados para a empresa.",
            },
            {
              label: "Escopo",
              recommended: "Atendi clientes corporativos e varejo, acompanhando pedidos, devoluções e prazos de entrega.",
              avoid: "Atendimento excelente e diferenciado.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Resumo profissional para carreira longa
        </h2>
        <p>
          O resumo não deve repetir todas as décadas de experiência. Use-o como filtro: função atual desejada, áreas fortes, ambientes conhecidos e competências recentes. Se a pauta for especificamente idade e recolocação, o guia de <BlogInlineLink href="/blog/curriculo-para-profissionais-acima-de-50-anos">currículo para profissionais acima de 50 anos</BlogInlineLink> aprofunda esse ponto.
        </p>
        <BlogExampleBox title="Resumo editável para perfil sênior">
          <p>
            Profissional de [área] com trajetória em [segmentos ou ambientes] e experiência em [responsabilidades principais]. Atuação com [sistemas, ferramentas ou processos] e apoio a [clientes, operação, liderança ou equipe]. Busco posição em [cargo] com foco em [demanda da vaga].
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que remover primeiro
        </h2>
        <p>
          Comece removendo o que não altera a avaliação da vaga: cursos sem relação, empregos muito antigos com tarefas repetidas, sistemas obsoletos que você não usa mais, frases de efeito, objetivos genéricos e dados pessoais. Depois corte detalhes duplicados.
        </p>
        <BlogChecklist
          items={[
            "Objetivo como busco crescimento profissional.",
            "Cursos antigos sem relação com a vaga.",
            "Listas de adjetivos sem evidência.",
            "Empregos antigos descritos com cinco tópicos cada.",
            "Ferramentas que você não saberia explicar em teste ou entrevista.",
            "Resultados estimados como se fossem medidos.",
          ]}
        />
        <p>
          Remover não significa diminuir sua história. Significa escolher a versão certa para aquela oportunidade. Um currículo para supervisão pode enfatizar treinamento, indicadores, rotina e equipe. Um currículo para execução técnica pode deixar liderança em segundo plano e mostrar ferramentas, procedimentos e problemas resolvidos.
        </p>
        <BlogExampleBox title="Mesmo histórico, foco diferente">
          <p className="font-semibold text-foreground">Para vaga de supervisão:</p>
          <p>Coordenação de rotina operacional, orientação de equipe, conferência de processos e comunicação com liderança.</p>
          <p className="font-semibold text-foreground">Para vaga técnica:</p>
          <p>Execução de processos operacionais, uso de [ferramenta/sistema], conferência de qualidade e resolução de pendências da rotina.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final de corte
        </h2>
        <p>
          Antes de enviar, leia o currículo como se cada linha pagasse aluguel. Se uma informação não ajuda a vaga, não explica sua trajetória e não prova competência, ela provavelmente pode sair ou ser resumida.
        </p>
        <BlogChecklist
          items={[
            "O currículo começa pelo cargo ou área que busco agora?",
            "As experiências recentes estão mais detalhadas que as antigas?",
            "Há uma seção de trajetória anterior quando a carreira é longa?",
            "Cada tópico usa atividade, contexto e evidência real?",
            "O documento evita repetir a mesma tarefa em várias empresas?",
            "A versão final continua verdadeira e fácil de explicar?",
          ]}
        />
        <p>
          Para testar uma versão focada em uma vaga específica, cole a descrição nos <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> e compare o currículo atual com uma adaptação mais objetiva.
        </p>
      </section>
    </div>
  );
}
