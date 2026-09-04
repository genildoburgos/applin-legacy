import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaProfissionaisAcimaDe50AnosContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como deve ser um currículo depois dos 50
        </h2>
        <p>
          Um <strong>currículo para profissionais acima de 50 anos</strong> deve mostrar o que você faz bem hoje, em quais ambientes já atuou, que problemas sabe resolver e quais conhecimentos continuam atuais. A idade não precisa virar tema do documento. A experiência, sim: organizada, relevante e fácil de ler.
        </p>
        <p>
          A pesquisa brasileira mostra dois movimentos ao mesmo tempo: há mais profissionais maduros trabalhando, mas o etarismo ainda aparece em processos seletivos. Por isso, o currículo precisa combater uma leitura apressada com fatos concretos: responsabilidades recentes, ferramentas, cursos, sistemas, atendimento, gestão, operação, segurança, vendas ou rotinas técnicas que você domina.
        </p>
        <p>
          Se a sua maior dúvida é cortar 20 ou 30 anos em poucas linhas, veja também o guia de <BlogInlineLink href="/blog/como-resumir-muita-experiencia-no-curriculo">como resumir muita experiência no currículo</BlogInlineLink>. Aqui o foco é a montagem completa do documento para profissionais 50+.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que a vaga precisa entender rapidamente
        </h2>
        <p>
          Pense no currículo como uma resposta curta para a vaga: cargo desejado, área de experiência, tipo de empresa ou operação, atividades principais e evidências recentes. Um profissional experiente não precisa provar que trabalhou muito; precisa mostrar que aquela bagagem conversa com o problema da empresa agora.
        </p>
        <BlogChecklist
          items={[
            "Qual cargo ou área você busca neste momento?",
            "Quais experiências recentes combinam com a vaga?",
            "Quais sistemas, equipamentos, ferramentas ou processos você usa de verdade?",
            "Quais cursos ou certificações mostram atualização?",
            "Quais responsabilidades antigas ainda são úteis para a vaga atual?",
            "Que informação está no currículo só porque sempre esteve?",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura recomendada para profissional experiente
        </h2>
        <p>
          A estrutura mais segura é direta: cabeçalho, resumo profissional, competências-chave, experiência recente, trajetória anterior resumida, formação, cursos e informações adicionais. Não há obrigação de usar uma página só. Duas páginas podem funcionar quando o conteúdo é útil e bem organizado.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Cabeçalho",
              recommended: "Nome, cidade/UF, telefone, e-mail profissional e LinkedIn quando estiver atualizado.",
              avoid: "CPF, RG, endereço completo, estado civil, data de nascimento e excesso de dados pessoais.",
            },
            {
              label: "Resumo",
              recommended: "Área, tipo de experiência, ambientes, ferramentas e objetivo atual.",
              avoid: "Frases sobre garra, juventude, disposição ou vontade de provar valor.",
            },
            {
              label: "Experiência",
              recommended: "Cargos recentes detalhados e experiências antigas agrupadas quando forem relevantes.",
              avoid: "Lista completa de empregos desde o início da carreira, todos com o mesmo peso.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever o resumo profissional
        </h2>
        <p>
          O resumo deve ter poucas linhas e responder a três pontos: área de atuação, experiências que importam para a vaga e atualização. Evite abrir com &ldquo;profissional com mais de 30 anos&rdquo; se esse número não ajuda a função. Muitas vezes é melhor trocar tempo bruto por escopo.
        </p>
        <BlogExampleBox title="Modelo editável de resumo 50+">
          <p>
            Profissional de [área/cargo] com experiência em [tipo de empresa, operação ou atendimento]. Atuação em [atividades principais], uso de [sistemas, ferramentas ou equipamentos] e relacionamento com [clientes, fornecedores, equipes ou liderança]. Busco oportunidade em [cargo/área] com foco em [responsabilidade compatível com a vaga].
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Resumo ruim e versão melhor com os mesmos fatos">
          <p className="font-semibold text-foreground">Ruim e genérico:</p>
          <p>
            <em>Tenho 56 anos, muita experiência, sou responsável, pontual, dedicado e preciso de uma oportunidade para mostrar meu valor.</em>
          </p>
          <p className="font-semibold text-foreground">Melhor, sem inventar fatos:</p>
          <p>
            <em>Profissional com experiência em rotinas administrativas, atendimento ao público e organização de documentos. Atuação com controle de planilhas, apoio a equipes internas e acompanhamento de solicitações. Busco vaga administrativa ou de atendimento em ambiente presencial ou híbrido.</em>
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Experiência recente deve ter mais espaço
        </h2>
        <p>
          Em geral, os cargos mais recentes merecem mais detalhes porque mostram seu ritmo atual de trabalho. Isso não significa apagar o passado. Significa dar destaque ao que a vaga provavelmente vai analisar primeiro: responsabilidades atuais, ferramentas em uso, tipo de cliente, porte da operação e resultados que você consegue explicar.
        </p>
        <BlogExampleBox title="Experiência recente bem descrita">
          <p className="font-semibold text-foreground">Assistente Administrativo | Empresa X | 2019 - 2025</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organização de documentos, cadastros e solicitações internas em sistema [nome do sistema, se verdadeiro].</li>
            <li>Atendimento a clientes e fornecedores por telefone, e-mail e balcão, registrando demandas e encaminhamentos.</li>
            <li>Apoio a controles de compras, notas, agenda e conferência de informações para a equipe administrativa.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Para áreas operacionais, o mesmo raciocínio vale. Em vez de dizer que trabalhou em produção, portaria, limpeza, manutenção ou transporte, descreva o ambiente, a rotina e os cuidados do trabalho. Isso ajuda quem lê a diferenciar experiência real de uma frase genérica.
        </p>
        <BlogExampleBox title="Exemplo para função operacional">
          <p className="font-semibold text-foreground">Auxiliar de Produção | Indústria Y | 2021 - 2025</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio à separação, conferência e abastecimento de materiais em linha de produção.</li>
            <li>Organização do posto de trabalho conforme orientação da liderança e procedimentos internos.</li>
            <li>Registro de ocorrências simples e comunicação de pendências para equipe responsável.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Experiência antiga pode virar trajetória resumida
        </h2>
        <p>
          Se você trabalhou muitos anos em funções parecidas, repetir cada cargo pode deixar o currículo pesado. Uma saída honesta é criar uma seção curta de trajetória anterior. Ela mostra continuidade sem tomar o espaço que precisa ir para experiências mais recentes.
        </p>
        <BlogExampleBox title="Modelo para trajetória anterior">
          <p className="font-semibold text-foreground">Trajetória anterior em operações e atendimento | 1998 - 2016</p>
          <p>
            Experiência em atendimento presencial, controle de estoque, apoio a vendas e rotinas administrativas em empresas de comércio e serviços. Atuação com organização de pedidos, contato com clientes, conferência de materiais e apoio a equipes operacionais.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cursos e atualização contam muito
        </h2>
        <p>
          Atualização não precisa ser curso caro. Pode ser capacitação técnica, informática, atendimento, vendas, segurança, gestão, Excel, sistemas de estoque, curso online, reciclagem profissional ou treinamento obrigatório da área. O importante é não colocar cursos inexistentes nem enfeitar certificados.
        </p>
        <BlogChecklist
          items={[
            "Nome do curso ou treinamento.",
            "Instituição ou plataforma, quando houver.",
            "Ano de conclusão ou previsão.",
            "Relação com a vaga, se o título do curso não for óbvio.",
            "Nível real de domínio para ferramentas como Excel, sistemas ou idiomas.",
          ]}
        />
        <p>
          Se você fez muitos cursos ao longo da vida, selecione os mais recentes e os mais próximos da vaga. Um curso antigo pode continuar no currículo quando é obrigatório ou estrutural para a profissão. Já treinamentos sem relação direta podem ficar de fora para o documento respirar melhor.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Habilidades devem ser observáveis
        </h2>
        <p>
          Uma lista de adjetivos costuma dizer pouco. Em vez de escrever apenas &ldquo;proativo&rdquo;, mostre atendimento a chamados, organização de equipe, conferência de documentos, treinamento de novos colegas, solução de pendências, manutenção de equipamentos ou negociação com clientes.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Atendimento",
              recommended: "Atendimento presencial e por telefone, registro de solicitações e acompanhamento de retorno ao cliente.",
              avoid: "Boa comunicação.",
            },
            {
              label: "Organização",
              recommended: "Controle de documentos, planilhas, estoque, agenda, pedidos ou ordens de serviço.",
              avoid: "Pessoa organizada e comprometida.",
            },
            {
              label: "Liderança",
              recommended: "Apoio a treinamento de equipe, distribuição de tarefas ou acompanhamento de rotina.",
              avoid: "Espírito de liderança sem exemplo prático.",
            },
          ]}
        />
        <p>
          Se você treinou colegas, cobriu férias de liderança, abriu ou fechou loja, acompanhou inventário, controlou caixa, lidou com reclamações ou conferiu documentos, isso pode ser mais forte do que uma lista de qualidades. A frase deve deixar claro o que você fez, em qual contexto e com qual responsabilidade.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que não colocar por causa da idade
        </h2>
        <p>
          Não é necessário colocar data de nascimento, número de documentos, foto, nome de familiares ou justificativas pessoais. Também não é recomendável alterar datas de formação ou emprego. O caminho mais seguro é reduzir dados que não ajudam a vaga e manter datas profissionais de forma coerente.
        </p>
        <p>
          Se houver uma pausa recente na carreira, trate isso com mais cuidado nos guias de <BlogInlineLink href="/blog/curriculo-para-voltar-ao-mercado-de-trabalho">currículo para voltar ao mercado de trabalho</BlogInlineLink> e <BlogInlineLink href="/blog/como-explicar-lacuna-no-curriculo">como explicar lacuna no currículo</BlogInlineLink>. Para um currículo 50+ sem pausa longa, basta organizar experiência e atualização.
        </p>
        <p>
          Também evite compensar possíveis preconceitos com frases defensivas, como &ldquo;apesar da idade&rdquo; ou &ldquo;tenho disposição de jovem&rdquo;. Esse tipo de texto desloca o foco para o que não deveria ser o centro da avaliação. Mostre disponibilidade, aprendizado e adaptação por meio de exemplos concretos.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Mini-checklist para adaptar a uma vaga real
        </h2>
        <p>
          Antes de enviar, leia a vaga e marque os requisitos que você realmente possui. Depois ajuste o resumo, as competências e as experiências recentes para usar palavras próximas às do anúncio, sem copiar responsabilidades que você nunca teve.
        </p>
        <BlogChecklist
          items={[
            "O cargo desejado aparece no objetivo ou resumo?",
            "As experiências recentes mostram tarefas parecidas com as da vaga?",
            "A seção de cursos prova atualização relevante?",
            "Experiências antigas estão resumidas em vez de ocupar metade do currículo?",
            "O arquivo está limpo, com texto selecionável e sem excesso visual?",
            "Tudo o que foi escrito pode ser explicado em entrevista?",
          ]}
        />
        <BlogExampleBox title="Exemplo de adaptação para uma vaga administrativa">
          <p className="font-semibold text-foreground">Vaga pede:</p>
          <p>
            <em>Atendimento ao cliente, organização de documentos, controle de planilhas e apoio a rotinas financeiras.</em>
          </p>
          <p className="font-semibold text-foreground">Currículo pode destacar, se for verdadeiro:</p>
          <p>
            <em>Experiência em atendimento presencial e telefônico, organização de documentos, controle de planilhas e apoio à conferência de pagamentos, notas e solicitações internas.</em>
          </p>
        </BlogExampleBox>
        <p>
          Se quiser revisar o currículo contra uma vaga específica, use os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para comparar o texto, ajustar termos e ver uma versão adaptada antes de decidir baixar.
        </p>
      </section>
    </div>
  );
}
