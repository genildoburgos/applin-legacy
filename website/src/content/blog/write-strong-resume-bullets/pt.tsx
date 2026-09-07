import { BlogChecklist, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function WriteStrongResumeBullets() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>
          Uma frase forte de experiência começa com uma ação específica e explica o processo, o contexto e uma evidência real quando existir. Em vez de escrever apenas “atendimento ao cliente” ou “responsável por organização”, mostre o que você fazia, para quem, com qual recurso e em qual situação. A frase deve ficar mais clara sem aumentar sua responsabilidade nem inventar resultados.
        </p>
      </section>

      <section className="space-y-4">
        <h2>O que torna um bullet mais forte?</h2>
        <p>
          Um bullet forte não precisa ter uma porcentagem, uma ferramenta famosa ou um verbo diferente em cada linha. Ele precisa permitir que outra pessoa entenda a tarefa sem pedir explicações básicas. Para isso, combine quatro elementos:
        </p>
        <BlogChecklist items={[
          "Ação: o que você fez.",
          "Objeto ou processo: em que atividade trabalhou.",
          "Contexto: para qual equipe, público ou ambiente.",
          "Evidência: volume, frequência, prazo ou resultado somente quando for verdadeiro.",
        ]} />
        <p>
          A estrutura não é uma fórmula obrigatória. Ela serve para descobrir o que está faltando. Algumas experiências não têm um número confiável, mas ainda podem ser descritas com contexto e frequência.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Como sair de uma frase vaga</h2>
        <h3>Comece pelo verbo correto</h3>
        <p>
          Prefira verbos que descrevam a ação: organizei, conferi, registrei, acompanhei, preparei, apoiei, atendi, separei, comuniquei ou atualizei. O verbo precisa respeitar seu papel. Se você ajudava uma equipe, “apoiei” é mais preciso que “coordenei”.
        </p>
        <h3>Nomeie a tarefa</h3>
        <p>
          “Rotinas administrativas” pode significar várias coisas. Especifique se envolvia documentos, agenda, planilhas, cadastro, atendimento, pedidos ou conferência. O recrutador consegue avaliar uma tarefa concreta com mais facilidade que uma categoria ampla.
        </p>
        <h3>Acrescente contexto</h3>
        <p>
          Informe o ambiente ou o público quando isso ajuda a entender a experiência: loja, condomínio, escritório, linha de produção, clientes presenciais ou equipe interna. O contexto diferencia tarefas parecidas.
        </p>
        <h3>Inclua evidência sem fabricar números</h3>
        <p>
          Uma evidência pode ser “diariamente”, “em apoio à equipe”, “antes do envio” ou “conforme a demanda”. Se você conhece um número porque ele fazia parte do controle, use-o. Não estime volume ou percentual para deixar o bullet mais impressionante.
        </p>
      </section>

      <BlogExampleBox title="Antes e depois">
        <p><strong className="text-foreground">Vaga:</strong> a oportunidade pede atendimento e registro de pedidos.</p>
        <p><strong className="text-foreground">Vago:</strong> “Atendimento ao cliente e rotinas da loja.”</p>
        <p><strong className="text-foreground">Mais claro:</strong> “Atendi clientes na escolha de produtos, esclareci dúvidas e registrei pedidos conforme a demanda da loja.”</p>
        <p><strong className="text-foreground">Por que funciona:</strong> a frase mostra ação, público, processo e contexto sem inventar uma meta de vendas.</p>
      </BlogExampleBox>

      <section className="space-y-4">
        <h2>Exemplos por tipo de experiência</h2>
        <h3>Administrativo</h3>
        <p>
          “Atualizei planilhas de controle, organizei documentos e apoiei a consulta de informações pela equipe.”
        </p>
        <h3>Produção e operação</h3>
        <p>
          “Apoiei o abastecimento da linha, organizei materiais e comuniquei necessidades à equipe responsável durante a rotina de produção.”
        </p>
        <h3>Serviços gerais</h3>
        <p>
          “Realizei a limpeza e organização de áreas comuns, repus materiais e sinalizei necessidades de manutenção.”
        </p>
        <h3>Trabalho informal ou autônomo</h3>
        <p>
          “Atendi clientes, combinei horários e organizei a execução de serviços de limpeza conforme cada solicitação.”
        </p>
        <p>
          O detalhe importante é não transformar uma tarefa comum em uma promessa vaga de “excelência”. Se a experiência foi informal, ela pode ser apresentada com profissionalismo e verdade. Para revisar a estrutura completa do documento, veja também o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Adapte os bullets para a vaga</h2>
        <p>
          A mesma experiência pode ter mais de uma versão legítima. Para uma vaga de atendimento, coloque primeiro contato com clientes, pedidos e resolução de dúvidas. Para uma vaga administrativa, priorize controles, documentos e sistemas. O fato original não muda; muda a ordem do que merece atenção.
        </p>
        <p>
          Leia a vaga e selecione os bullets mais próximos do trabalho desejado. Use termos da oportunidade apenas quando eles descrevem o que você fez. Para entender como preparar o documento para sistemas de triagem, consulte o guia de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.
        </p>
        <BlogChecklist items={[
          "Coloque as experiências mais relevantes primeiro.",
          "Use o mesmo idioma predominante da vaga quando fizer sentido.",
          "Explique siglas ou sistemas pouco conhecidos.",
          "Corte tarefas que não ajudam a candidatura atual.",
          "Mantenha o cargo e o período corretos.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Quantidade, tamanho e tempo verbal</h2>
        <p>
          Use bullets suficientes para explicar a experiência relevante, sem transformar o currículo em uma descrição completa do dia de trabalho. Experiências recentes e próximas da vaga podem ter mais detalhes; experiências antigas ou menos relacionadas podem ser resumidas.
        </p>
        <p>
          Uma frase curta costuma ser mais fácil de ler, mas não corte o contexto a ponto de voltar ao genérico. Evite parágrafos longos, listas de adjetivos e vários bullets que repetem a mesma tarefa. Para trabalhos atuais, use o presente se ainda executa a atividade; para trabalhos encerrados, use o passado.
        </p>
        <p><strong className="text-foreground">Fórmula visual:</strong> verbo + tarefa + contexto + ferramenta (se relevante) + evidência (se verificável). Exemplo administrativo: “Atualizei planilhas de pedidos no Excel, apoiando o controle do setor comercial”. Exemplo de loja: “Registrei pedidos no sistema de vendas e acompanhei trocas conforme a rotina da loja”. Exemplo de produção: “Abasteci a linha com materiais separados por ordem de produção, comunicando faltas à equipe”. Se não houver ferramenta ou resultado mensurável, não force esses campos.</p>
      </section>

      <section className="space-y-4">
        <h2>Erros que enfraquecem a experiência</h2>
        <BlogChecklist items={[
          "Começar todas as frases com “responsável por”.",
          "Usar “gestão”, “liderança” ou “estratégia” para tarefas que não tinham esse escopo.",
          "Colocar números aproximados para parecer mais experiente.",
          "Repetir palavras-chave sem explicar a atividade.",
          "Escrever competências comportamentais sem uma situação que as sustente.",
          "Copiar o anúncio da vaga em vez de traduzir sua própria trajetória.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Checklist final do bullet</h2>
        <BlogChecklist items={[
          "A frase começa com uma ação compreensível.",
          "O leitor entende qual tarefa foi executada.",
          "O contexto não ficou genérico demais.",
          "Ferramentas, números e resultados são verdadeiros.",
          "A frase é compatível com o cargo e o período informados.",
          "Eu conseguiria explicar esse bullet em uma entrevista.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Quer revisar seu currículo para uma vaga específica?</h2>
        <p>
          Conheça os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para enviar seu currículo, colar a descrição da vaga e revisar uma adaptação mais clara antes de decidir baixar.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>Preciso usar verbos diferentes em todos os bullets?</h3>
        <p>Não. Precisão é mais importante que variedade artificial. Repetir um verbo adequado é melhor que usar um termo que exagera sua experiência.</p>
        <h3>Posso usar números no currículo?</h3>
        <p>Sim, quando o número for conhecido e puder ser explicado. Não invente quantidade, percentual, economia ou meta.</p>
        <h3>Quantos bullets devo colocar?</h3>
        <p>Use os suficientes para explicar as atividades mais relevantes. Dê mais espaço às experiências recentes e relacionadas à vaga.</p>
        <h3>Como escrever quando não tenho resultados mensuráveis?</h3>
        <p>Descreva ação, processo, contexto e frequência. Uma rotina bem explicada é mais útil que um resultado estimado.</p>
      </section>
    </div>
  );
}
