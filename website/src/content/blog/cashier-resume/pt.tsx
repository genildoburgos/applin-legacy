import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CashierResume() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>Um <strong className="text-foreground">currículo para operador de caixa</strong> deve mostrar as tarefas que você realmente executou: abertura e fechamento, registro de produtos, pagamentos, conferência, atendimento e uso de PDV. Inclua sangria, trocas, prevenção de perdas ou metas somente quando fizeram parte da sua rotina e você puder explicar como trabalhava.</p>
      </section>

      <section className="space-y-4">
        <h2>Contexto e intenção de busca</h2>
        <p>Quem procura esse modelo geralmente precisa adaptar uma experiência de supermercado, loja, padaria ou atendimento para uma vaga específica. Por isso, não basta escrever “operador de caixa” e listar qualidades. O recrutador precisa entender o ambiente, o tipo de atendimento, os meios de pagamento e o nível de responsabilidade assumido.</p>
        <p>Comece pelo que aproxima sua trajetória da vaga. Para uma loja, atendimento e registro de pedidos podem ser mais relevantes; para um supermercado, conferência, fechamento e procedimentos do caixa podem ganhar espaço. A estrutura geral pode ser simples, como explica o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>.</p>
      </section>

      <section className="space-y-4">
        <h2>O que a CBO ajuda a nomear</h2>
        <p>A CBO do Ministério do Trabalho identifica “operador de caixa” pelo código 4211-25 e inclui contextos como caixa de loja, comércio, supermercado e alimentação. A CBO é uma classificação administrativa: ela não substitui o nome do cargo usado pela empresa nem cria, sozinha, requisito para a vaga. Use o título que corresponde à sua experiência e descreva as tarefas concretas.</p>
      </section>

      <section className="space-y-4">
        <h2>Método passo a passo</h2>
        <h3>1. Defina o cargo e o ambiente</h3>
        <p>Use o nome da função da vaga quando ele corresponder à sua experiência. Em seguida, identifique se você atuava em supermercado, comércio, alimentação, bilheteria ou outro contexto. O ambiente ajuda a escolher os exemplos certos.</p>
        <h3>2. Liste a rotina real</h3>
        <p>Anote, antes de escrever, o que acontecia no seu turno: preparava o caixa, conferia valores, registrava compras, recebia pagamentos, emitia comprovantes, orientava clientes, fazia fechamento ou encaminhava divergências? Marque apenas as tarefas que você executava, sem assumir atividades de supervisão.</p>
        <h3>3. Nomeie sistemas e processos</h3>
        <p>Cite o PDV ou sistema de caixa usado, mas informe o nível real. Se você apenas registrava produtos e pagamentos, escreva isso. Sangria, cancelamento, troca, cartão, Pix e conferência entram apenas quando eram procedimentos conhecidos por você.</p>
        <h3>4. Transforme tarefas em frases</h3>
        <p>Use ação + processo + contexto. “Registrei produtos e pagamentos no sistema de caixa, atendendo clientes da loja” é mais informativo que “trabalhava no caixa”. Quando houver um número confiável, ele pode entrar; não invente volume ou percentual.</p>
        <h3>5. Adapte à descrição da vaga</h3>
        <p>Compare o anúncio com sua lista e coloque primeiro as experiências compatíveis. Use as palavras do anúncio de forma natural, somente quando descrevem sua vivência. Para uma explicação sobre leitura por sistemas, consulte o artigo de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.</p>
      </section>

      <BlogExampleBox title="Exemplos práticos">
        <p><strong className="text-foreground">Frase vaga:</strong> “Operava o caixa e atendia clientes.”</p>
        <p><strong className="text-foreground">Mais clara:</strong> “Realizei atendimento, registrei produtos e processei pagamentos no sistema de caixa conforme os procedimentos da loja.”</p>
        <p><strong className="text-foreground">Com fechamento:</strong> “Apoiei a conferência e o fechamento do caixa ao final do turno, seguindo a rotina definida pela equipe.”</p>
        <p><strong className="text-foreground">Sem experiência formal:</strong> “Apoiei o atendimento e o registro de pedidos em atividade familiar, conforme a demanda diária.”</p>
      </BlogExampleBox>

      <section className="space-y-4">
        <h2>Como escolher habilidades</h2>
        <p>Prefira competências demonstradas por tarefas: atendimento presencial, registro de compras, conferência, meios de pagamento, organização do posto, comunicação de divergências e uso de sistema. “Boa comunicação” pode aparecer no resumo, mas fica mais convincente quando ligada a uma ação concreta.</p>
        <BlogComparisonTable rows={[
          { label: "Supermercado", recommended: "Registro de produtos, pagamentos, conferência e fechamento quando reais.", avoid: "Inventar controle de estoque ou metas de produtividade." },
          { label: "Farmácia", recommended: "Atendimento, registro de produtos, pagamentos e encaminhamento de dúvidas conforme a rotina real.", avoid: "Afirmar orientação farmacêutica ou responsabilidade técnica." },
          { label: "Loja", recommended: "Atendimento, pedidos, trocas e organização conforme a rotina exercida.", avoid: "Afirmar que vendia ou atingia metas sem evidência." },
          { label: "Primeiro emprego", recommended: "Atendimento, organização, aprendizagem e vivências transferíveis.", avoid: "Declarar experiência de caixa inexistente." },
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Objetivo, resumo e estrutura</h2>
        <p>No objetivo, seja direto: “Operador de Caixa” ou “Operador de Caixa em supermercado”, por exemplo. Não é necessário escrever uma frase sobre crescer na empresa. O resumo pode mencionar atendimento, registro de compras, pagamentos e conferência, mas deve deixar claro o nível de experiência e não prometer rapidez, precisão absoluta ou domínio de sistema.</p>
        <p>Na experiência profissional, informe empresa, cargo e período. Use de três a cinco tópicos para a experiência mais próxima da vaga. Para trabalhos antigos ou menos relacionados, reduza os detalhes. Na formação, coloque escolaridade, curso e situação correta. Cursos de atendimento, informática ou operação de caixa só entram se foram realmente concluídos ou estão em andamento.</p>
        <p>Se está buscando o primeiro emprego, destaque vivências de atendimento, organização de eventos, comércio familiar ou projetos escolares quando forem verdadeiras. Explique a atividade e não apresente uma ajuda eventual como emprego formal. O guia de <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo para primeiro emprego</BlogInlineLink> pode ajudar nessa adaptação.</p>
        <BlogExampleBox title="Resumo editável">
          <p>Profissional com experiência em atendimento ao cliente, registro de compras e processamento de pagamentos em [tipo de estabelecimento]. Vivência com [conferência/fechamento/organização] conforme os procedimentos da equipe e uso de [sistema real] no nível [básico/intermediário].</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2>Como falar de resultados sem inventar</h2>
        <p>Nem todo operador de caixa tem acesso a indicadores. Você pode demonstrar contribuição descrevendo uma rotina verificável: conferência antes do fechamento, encaminhamento de divergências, organização de comprovantes ou orientação sobre formas de pagamento. Se conhece uma quantidade por registro da empresa, use-a; se não conhece, não faça estimativas para preencher o currículo.</p>
        <p>Também evite atribuir ao caixa responsabilidades que pertenciam ao fiscal, líder ou gerente. Dizer “comuniquei uma divergência à liderança” é diferente de dizer “resolvi todas as diferenças do caixa”. A primeira frase mostra uma ação real e respeita o escopo da função.</p>
      </section>

      <section className="space-y-4">
        <h2>Erros comuns</h2>
        <BlogChecklist items={["Copiar a descrição da vaga sem explicar sua própria rotina.", "Usar “responsável por tudo” ou transformar apoio em supervisão.", "Informar Excel, PDV ou sistema que você nunca utilizou.", "Inventar quantidade de clientes, valores recebidos, metas ou redução de perdas.", "Listar muitos adjetivos e esquecer pagamentos, conferência e atendimento reais.", "Incluir CPF, RG, foto ou outros dados pessoais sem solicitação da empresa."]} />
      </section>

      <section className="space-y-4">
        <h2>Checklist antes de enviar</h2>
        <BlogChecklist items={["Cargo, empresa, cidade e período estão corretos.", "O objetivo cita operador de caixa ou a função específica da vaga.", "As tarefas mostram atendimento, registro, pagamentos ou conferência quando aplicáveis.", "O sistema e os meios de pagamento estão no nível verdadeiro.", "A experiência informal está identificada com clareza.", "O documento tem cabeçalho, resumo, experiência, formação e habilidades relevantes.", "O arquivo está legível, revisado e sem números inventados."]} />
      </section>

      <section className="space-y-4">
        <h2>Quer adaptar seu currículo?</h2>
        <p>Se você já tem um currículo e uma vaga em vista, conheça os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para organizar as informações, comparar os requisitos e revisar o texto antes do envio.</p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>Posso incluir experiência informal?</h3>
        <p>Sim, identificando a atividade e descrevendo tarefas reais.</p>
        <h3>Preciso colocar foto?</h3>
        <p>Somente se a empresa pedir explicitamente.</p>
      </section>
    </div>
  );
}
