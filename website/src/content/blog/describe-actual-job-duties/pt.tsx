import { BlogChecklist, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function DescribeActualJobDuties() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta: como descrever atividades no currículo</h2>
        <p>
          Para saber como descrever atividades no currículo, mantenha o cargo ou o tipo de trabalho verdadeiro e explique as tarefas com ação, contexto, ferramentas e nível de responsabilidade. Escreva o que você realmente fazia, para quem, em qual ambiente e com que frequência. Assim, o recrutador entende sua experiência mesmo quando o cargo era genérico, informal, autônomo ou operacional.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Contexto e intenção de busca</h2>
        <p>
          A dúvida costuma aparecer quando a pessoa sabe executar o trabalho, mas não sabe transformar a rotina em texto de currículo. “Ajudante”, “auxiliar”, “serviços gerais” e “autônomo” podem significar atividades muito diferentes. O título sozinho não mostra se você organizava estoque, atendia clientes, fazia entregas, limpava ambientes ou apoiava uma equipe.
        </p>
        <p>
          A descrição profissional não serve para trocar o cargo registrado por um título mais valorizado. Ela serve para tornar sua experiência compreensível e aproximá-la da vaga. Para organizar a estrutura completa do documento, consulte o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Método passo a passo</h2>
        <h3>1. Faça um inventário da rotina</h3>
        <p>Anote tarefas, ambiente, período, público atendido, materiais, equipamentos, sistemas e pessoas com quem você trabalhava. Não é preciso publicar tudo: primeiro reúna os fatos.</p>
        <BlogChecklist items={[
          "Cargo registrado ou nome pelo qual a atividade era conhecida.",
          "Empresa, cliente, negócio familiar ou atuação por conta própria.",
          "Tarefas executadas com frequência e tarefas ocasionais.",
          "Ferramentas, documentos, equipamentos e processos realmente usados.",
          "Autonomia real: apoio, execução, conferência ou liderança.",
        ]} />
        <h3>2. Comece com um verbo de ação</h3>
        <p>Prefira “organizei”, “apoiei”, “realizei”, “conferi”, “atendi”, “instalei”, “registrei” ou “acompanhei”. O verbo deve refletir sua participação. Use “liderei” ou “coordenei” somente quando essa era sua responsabilidade.</p>
        <h3>3. Acrescente contexto e escopo</h3>
        <p>Depois da ação, explique onde ela acontecia e qual era o objetivo. “Organizei materiais” fica mais útil como “organizei materiais para abastecimento da equipe”, se isso for verdadeiro. Se houver números confiáveis, use-os; caso contrário, não estime.</p>
        <h3>4. Adapte a ordem à vaga</h3>
        <p>Leia o anúncio e coloque primeiro as tarefas que têm relação com a oportunidade. Não copie a vaga: traduza sua experiência com palavras que você consegue explicar em uma entrevista.</p>
        <h3>5. Revise cada bullet</h3>
        <p>Leia a frase como se você não conhecesse a empresa. Se ainda houver dúvida, acrescente o objeto da ação ou o ambiente: “atendi clientes” pode virar “atendi clientes no balcão e encaminhei pedidos”, quando isso representar sua rotina. Bullets curtos e específicos facilitam a leitura e reduzem interpretações erradas.</p>
      </section>

      <section className="space-y-4">
        <h2>Matriz para sair do cargo genérico</h2>
        <p>Preencha a matriz antes de escrever os bullets. Ela preserva o cargo oficial e impede que uma tarefa real seja inflada para parecer outro cargo.</p>
        <table className="w-full border-collapse text-left text-sm leading-6"><thead><tr className="border-b border-border"><th className="py-3 pr-3">Cargo registrado</th><th className="px-3 py-3">Tarefa executada</th><th className="px-3 py-3">Contexto</th><th className="px-3 py-3">Ferramenta</th><th className="py-3 pl-3">Evidência</th></tr></thead><tbody><tr className="border-b border-border/70"><td className="py-3 pr-3">Auxiliar</td><td className="px-3 py-3">Conferi materiais</td><td className="px-3 py-3">Estoque de loja</td><td className="px-3 py-3">Planilha</td><td className="py-3 pl-3">Registro de entradas</td></tr><tr><td className="py-3 pr-3">Serviços gerais</td><td className="px-3 py-3">Organizei áreas</td><td className="px-3 py-3">Condomínio</td><td className="px-3 py-3">Checklist</td><td className="py-3 pl-3">Rotina por turno</td></tr></tbody></table>
        <p>Para trabalho informal, apoio operacional ou atividade autônoma, substitua “cargo registrado” por uma identificação honesta, como “Profissional autônomo” ou “Apoio em negócio familiar”.</p>
      </section>

      <section className="space-y-4">
        <h2>Exemplos práticos</h2>
        <BlogExampleBox title="Do cargo genérico à atividade clara">
          <p><strong className="text-foreground">Fraco:</strong> “Responsável por serviços gerais.”</p>
          <p><strong className="text-foreground">Melhor:</strong> “Apoiei a limpeza e a organização de áreas comuns, repus materiais e comuniquei necessidades de manutenção à equipe.”</p>
          <p><strong className="text-foreground">Por que funciona:</strong> mostra ações e contexto sem transformar apoio em supervisão.</p>
        </BlogExampleBox>
        <h3>Trabalho informal</h3>
        <p>“Realizei serviços de limpeza em residências, combinei horários com clientes e organizei os materiais necessários para cada atendimento.” Informe o período aproximado e a natureza da atividade. Veja também o guia de <BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">trabalho informal no currículo</BlogInlineLink>.</p>
        <h3>Atividade autônoma</h3>
        <p>“Prestei serviços de manutenção básica para clientes, combinei escopo e prazo e registrei os materiais usados em cada atendimento.” Se a experiência foi independente, isso pode ser identificado sem inventar empresa ou carteira assinada. Consulte o conteúdo sobre <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink>.</p>
        <h3>Cargo registrado diferente da função</h3>
        <p>Mantenha “Auxiliar administrativo” no título e descreva: “Apoiei o atendimento, atualizei cadastros, organizei documentos e acompanhei planilhas internas.” Não escreva “gestão da carteira de clientes” se você apenas fazia apoio.</p>
        <h3>Apoio em estoque</h3>
        <p>“Apoiei a conferência e a separação de materiais, organizei itens por identificação e comuniquei divergências à equipe responsável.” A frase mostra contribuição e processo sem afirmar que você administrava todo o estoque.</p>
      </section>

      <section className="space-y-4">
        <h2>Erros comuns</h2>
        <BlogChecklist items={[
          "Trocar o cargo oficial por um título que você nunca teve.",
          "Usar adjetivos como “proativo” no lugar de tarefas observáveis.",
          "Começar todos os bullets com “responsável por”, sem mostrar ação.",
          "Inventar números, ferramentas, clientes, equipe ou autonomia.",
          "Listar a rotina inteira sem destacar o que conversa com a vaga.",
          "Copiar as responsabilidades do anúncio e chamar isso de experiência.",
        ]} />
        <p>Outro erro é misturar atividade, habilidade e resultado na mesma frase sem deixar claro o que aconteceu. Primeiro descreva a tarefa; depois, se houver uma consequência verificável, acrescente-a. “Reduzi perdas” só deve aparecer quando você conhece a base de comparação e consegue explicar como chegou a essa conclusão.</p>
      </section>

      <section className="space-y-4">
        <h2>Checklist antes de enviar</h2>
        <BlogChecklist items={[
          "O leitor entende o que eu fazia sem conhecer a empresa?",
          "Cada bullet tem uma ação e algum contexto?",
          "Diferenciei apoio, execução, conferência e liderança?",
          "As atividades mais relacionadas à vaga aparecem primeiro?",
          "Consigo contar um exemplo real para cada afirmação?",
          "Revisei datas, ortografia, contato e formatação?",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Quer adaptar seu currículo para uma vaga?</h2>
        <p>Nos <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>, você pode enviar o currículo e informar a oportunidade para revisar uma versão mais clara antes de decidir o próximo passo.</p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>Posso explicar um cargo registrado diferente da função?</h3>
        <p>Sim. Mantenha o cargo oficial e use os bullets para descrever as tarefas reais, sem substituir o registro por um título inventado.</p>
        <h3>Como falar de uma experiência informal?</h3>
        <p>Informe o tipo de serviço, o público, as tarefas e o período aproximado quando souber. Trabalho informal pode ser apresentado com clareza sem esconder sua natureza.</p>
        <h3>Devo colocar todas as atividades que já fiz?</h3>
        <p>Não. Priorize tarefas recentes ou relacionadas à vaga e resuma o que não ajuda na candidatura atual.</p>
        <h3>Como explicar isso em entrevista?</h3>
        <p>Conte qual era o contexto, quais tarefas você executava e em que situações assumia cada responsabilidade. Use exemplos verdadeiros e objetivos.</p>
      </section>
    </div>
  );
}
