import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function SelectJobDescriptionKeywords() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>
          Para escolher palavras-chave para o currículo, leia a descrição da vaga e separe os termos em quatro grupos: requisitos, atividades, ferramentas e comportamentos. Depois compare cada termo com uma experiência, curso ou projeto que você realmente consiga explicar. Use as palavras importantes apenas onde elas fizerem sentido; adaptar o currículo não é copiar o anúncio nem repetir termos para tentar enganar um sistema.
        </p>
      </section>

      <section className="space-y-4">
        <h2>O que são palavras-chave no currículo?</h2>
        <p>
          São os termos que ajudam a identificar o tipo de profissional, atividade, ferramenta ou conhecimento descrito em uma vaga. Podem ser nomes de cargos, sistemas, documentos, técnicas, certificações, processos ou competências. Em uma vaga administrativa, por exemplo, podem aparecer “controle de documentos”, “planilhas”, “atendimento” e “organização de agenda”.
        </p>
        <p>
          Esses termos servem para aproximar o currículo da linguagem da oportunidade. Eles não substituem a experiência. Um currículo com a palavra “Excel” várias vezes, mas sem explicar como a ferramenta foi usada, continua fraco para o recrutador e difícil de sustentar em uma entrevista.
        </p>
        <p>
          Se você ainda precisa organizar a estrutura geral do documento, comece pelo guia de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>. Este artigo trata de uma etapa específica: decidir quais termos da vaga merecem aparecer na sua versão.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Separe a vaga antes de editar</h2>
        <p>
          Não comece copiando a descrição para um editor. Primeiro, faça uma leitura de diagnóstico e marque os termos por função. Essa separação evita que um benefício, uma exigência legal e uma tarefa diária sejam tratados como se fossem a mesma coisa.
        </p>
        <BlogComparisonTable
          rows={[
            { label: "Requisito", recommended: "CNH, formação, disponibilidade ou certificação que você realmente possui.", avoid: "Adicionar algo apenas porque é obrigatório na vaga." },
            { label: "Atividade", recommended: "Tarefa que você já executou e consegue descrever com um exemplo.", avoid: "Copiar toda a lista de responsabilidades do anúncio." },
            { label: "Ferramenta", recommended: "Sistema, equipamento ou método que você efetivamente usou.", avoid: "Declarar domínio por ter visto o nome da ferramenta." },
            { label: "Comportamento", recommended: "Mostrar organização, atenção ou atendimento por meio de uma situação real.", avoid: "Listar adjetivos sem nenhuma evidência." },
          ]}
        />
        <p>
          Em seguida, marque cada termo como “tenho”, “tenho parcialmente” ou “não tenho”. O terceiro grupo não entra no currículo como se fosse experiência. O segundo pode aparecer somente se você explicar o que realmente fez, sem transformar contato breve em domínio.
        </p>
        <p>Uma matriz simples ajuda: <strong className="text-foreground">termo da vaga → tipo de requisito → evidência real → local no currículo</strong>. Exemplo: “controle de pedidos → atividade → registrei pedidos em sistema interno → experiência profissional”. Se não houver evidência, deixe o termo fora; a matriz serve para priorizar clareza, não para preencher todas as lacunas.</p>
      </section>

      <section className="space-y-4">
        <h2>Método em cinco passos</h2>
        <h3>1. Leia a vaga inteira</h3>
        <p>
          O título da vaga não conta toda a história. Leia atividades, requisitos, formação, horário, ambiente e informações sobre a empresa. Muitas palavras relevantes aparecem fora da lista de competências.
        </p>
        <h3>2. Remova termos genéricos</h3>
        <p>
          Palavras como “proativo”, “dinâmico” e “comprometido” são difíceis de provar sozinhas. Não é necessário eliminá-las sempre, mas priorize ações observáveis, como conferir pedidos, organizar documentos ou atender clientes.
        </p>
        <h3>3. Encontre evidência na sua trajetória</h3>
        <p>
          Para cada palavra importante, responda: em que situação usei isso? Com qual ferramenta? Para qual público? Com que frequência? Se você não consegue responder, o termo provavelmente precisa ficar fora ou ser escrito de forma mais cuidadosa.
        </p>
        <h3>4. Escolha os termos principais</h3>
        <p>
          Dê prioridade ao que aparece várias vezes, ao que define a rotina da vaga e ao que combina com sua experiência mais recente. Não existe um número mágico de palavras-chave. O limite é a clareza do currículo.
        </p>
        <h3>5. Distribua sem repetir artificialmente</h3>
        <p>
          Um termo pode aparecer no resumo, em uma experiência ou na seção de habilidades quando for pertinente. Não há necessidade de colocá-lo em todas as partes. A repetição excessiva torna o texto cansativo e pode esconder a informação que realmente importa.
        </p>
      </section>

      <BlogExampleBox title="Exemplo de filtro de verdade">
        <p><strong className="text-foreground">Vaga:</strong> atendimento, registro de pedidos e uso de sistema interno.</p>
        <p><strong className="text-foreground">Experiência real:</strong> você atendia clientes e registrava pedidos, mas usava outro sistema.</p>
        <p><strong className="text-foreground">Adaptação honesta:</strong> “Atendimento a clientes e registro de pedidos em sistema interno.”</p>
        <p><strong className="text-foreground">O que não fazer:</strong> inserir o nome do sistema da vaga ou declarar domínio de uma ferramenta nunca utilizada.</p>
      </BlogExampleBox>

      <section className="space-y-4">
        <h2>Onde colocar as palavras-chave</h2>
        <h3>Resumo profissional</h3>
        <p>
          Use os termos que definem seu perfil e o objetivo da candidatura. Um resumo de auxiliar administrativo pode mencionar atendimento, organização de documentos e planilhas se essas atividades fizerem parte da trajetória.
        </p>
        <h3>Experiência profissional</h3>
        <p>
          Este é o lugar mais importante porque conecta palavra e evidência. Em vez de escrever apenas “Excel”, explique o controle, a conferência ou o acompanhamento feito com a ferramenta.
        </p>
        <h3>Habilidades, cursos e certificações</h3>
        <p>
          Use essas seções para conhecimentos que não ficaram claros nas experiências. Separe o que você pratica do que apenas estudou e não use uma certificação vencida como se fosse atual.
        </p>
        <p>
          Para transformar os termos escolhidos em um documento legível, consulte também o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Sinônimos: quando usar e quando evitar</h2>
        <p>
          Às vezes, a vaga usa “controle de estoque” e seu currículo usa “conferência de mercadorias”. Os termos podem estar relacionados, mas não são automaticamente iguais. Se você conferia entradas e saídas, escreva isso. Se apenas organizava produtos, não se apresente como responsável pelo controle completo.
        </p>
        <p>
          A melhor adaptação preserva o significado da experiência e aproxima a linguagem da vaga. Não troque um cargo, ferramenta ou responsabilidade por um termo mais sofisticado somente para parecer mais aderente.
        </p>
      </section>

      <section className="space-y-4">
        <h2>O que evitar</h2>
        <BlogChecklist items={[
          "Copiar parágrafos inteiros da descrição da vaga.",
          "Repetir a mesma palavra em todas as seções do currículo.",
          "Adicionar ferramenta, curso ou certificação que você não possui.",
          "Usar uma palavra-chave sem ligá-la a uma tarefa ou evidência.",
          "Trocar o cargo oficial por um título que aumenta sua responsabilidade.",
          "Prometer aprovação em ATS apenas porque alguns termos foram incluídos.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Checklist antes de enviar</h2>
        <BlogChecklist items={[
          "Li a descrição completa da vaga.",
          "Separei requisitos, atividades, ferramentas e comportamentos.",
          "Conferi cada termo contra uma experiência real.",
          "Priorizei palavras relevantes sem copiar o anúncio.",
          "Coloquei os termos no contexto de frases claras.",
          "Revisei o currículo pensando no que explicaria em entrevista.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Precisa adaptar seu currículo para uma vaga?</h2>
        <p>
          Você pode conhecer os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para enviar seu currículo, informar a vaga e revisar uma versão adaptada antes de decidir o próximo passo.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>Devo copiar exatamente as palavras da vaga?</h3>
        <p>Somente quando elas descrevem uma experiência real e cabem naturalmente no currículo. Copiar a descrição inteira não é adaptação.</p>
        <h3>O que fazer com uma ferramenta que nunca usei?</h3>
        <p>Deixe a ferramenta fora ou mencione uma experiência transferível verdadeira, sem declarar domínio ou prática que não existiu.</p>
        <h3>Quantas palavras-chave devo usar?</h3>
        <p>Use as necessárias para explicar sua aderência. A clareza e a evidência são mais importantes que atingir uma quantidade fixa.</p>
        <h3>Posso usar o mesmo currículo para todas as vagas?</h3>
        <p>Mantenha uma base, mas ajuste resumo, ordem das experiências e termos principais para cada oportunidade relevante.</p>
      </section>
    </div>
  );
}
