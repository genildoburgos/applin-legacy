import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function TruckDriverResume() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>Um currículo para motorista de caminhão precisa deixar claros o tipo de veículo, as cargas, as rotas, a documentação e os procedimentos de segurança que você realmente conhece. Categoria da CNH, EAR e MOPP só devem aparecer quando forem verdadeiros e relevantes para a vaga. Não invente quilometragem, carga, curso ou disponibilidade.</p>
      </section>

      <section className="space-y-4">
        <h2>Contexto e intenção de busca</h2>
        <p>Quem procura esse modelo geralmente quer transformar uma experiência prática em um documento que o recrutador consiga avaliar rapidamente. “Motorista” é amplo: dirigir caminhão em rota urbana, carreta em viagens, veículo de distribuição ou transporte especializado envolve rotinas diferentes.</p>
        <p>O currículo deve responder à vaga com fatos. Se a base do documento ainda estiver desorganizada, veja o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>. Aqui, o foco é apresentar a experiência de transporte de forma específica.</p>
      </section>

      <section className="space-y-4">
        <h2>Método passo a passo</h2>
        <h3>1. Confirme os requisitos formais</h3>
        <p>Confira a categoria atual da CNH, o registro EAR quando aplicável e os cursos concluídos. São informações diferentes: a categoria indica os veículos autorizados; EAR é uma observação relacionada ao exercício de atividade remunerada; MOPP é o nome popular do curso especializado para transporte de produtos perigosos. A exigência depende do tipo de operação e da regra aplicável, então não trate nenhum deles como universal.</p>
        <h3>2. Descreva veículo, carga e rota</h3>
        <p>Nomeie o tipo de veículo que dirigiu, a natureza da carga e o tipo de percurso. Use região ou modalidade de rota quando não tiver uma distância precisa. Não transforme uma viagem ocasional em experiência principal.</p>
        <h3>3. Registre a rotina operacional</h3>
        <p>Inclua conferência de pedidos, notas ou romaneios, checklist, vistoria, rastreamento, comunicação com a base, coleta, entrega e comprovantes quando essas tarefas faziam parte do trabalho.</p>
        <h3>4. Adapte ao anúncio</h3>
        <p>Para distribuição urbana, destaque entregas, conferência e contato com clientes. Para viagens, dê atenção a rotas, paradas, documentação e disponibilidade real. Para carga especializada, destaque somente os cursos e procedimentos que você possui.</p>
        <BlogChecklist items={["Categoria da CNH correta.", "Veículo e tipo de carga comprováveis.", "Região ou modalidade de rota verdadeira.", "Documentos e controles realmente usados.", "Disponibilidade compatível com sua rotina."]} />
        <h3>5. Escreva bullets verificáveis</h3>
        <p>Comece cada bullet com uma ação e evite transformar qualidades em promessas. “Conferi a documentação da carga antes da saída” é mais informativo do que “sou cuidadoso”. Se você atuava sob orientação, use “apoiei” ou “acompanhei”. Isso não diminui a experiência; apenas apresenta o escopo correto.</p>
      </section>

      <section className="space-y-4">
        <h2>Exemplos práticos</h2>
        <BlogExampleBox title="Como transformar experiência em bullet">
          <p><strong className="text-foreground">Genérico:</strong> “Motorista de caminhão experiente.”</p>
          <p><strong className="text-foreground">Mais claro:</strong> “Realizei o transporte de cargas em rotas regionais, conferi documentos e comuniquei ocorrências à base.”</p>
          <p><strong className="text-foreground">Entregas:</strong> “Realizei coletas e entregas em [região], conferindo pedidos e comprovantes conforme a rota.”</p>
        </BlogExampleBox>
        <h3>Resumo profissional</h3>
        <p>Um resumo pode combinar categoria, veículo, tipo de carga, rota e rotina documental: “Motorista com experiência em [veículo] e [tipo de rota], atuando com [carga ou operação] e conferência de documentos.” Complete apenas os campos verdadeiros.</p>
        <h3>Experiência informal ou autônoma</h3>
        <p>Identifique a atividade como autônoma ou prestação de serviço e descreva o que foi feito. Não crie uma transportadora, cliente ou vínculo que não existiu. Para entender esse tipo de registro, leia o guia de <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink>.</p>
        <h3>Quando a experiência foi curta</h3>
        <p>Mesmo uma experiência curta pode ser relevante se coincidir com a vaga. Informe o período correto e selecione as tarefas que realmente executou, como coleta, entrega, conferência ou comunicação com a base. Não compense pouco tempo com números inventados.</p>
      </section>

      <section className="space-y-4">
        <h2>O que destacar e o que evitar</h2>
        <BlogComparisonTable rows={[
          { label: "Carga", recommended: "Tipo de carga que você realmente transportou.", avoid: "Mencionar produto perigoso sem experiência ou curso." },
          { label: "CNH", recommended: "Categoria atual e EAR, quando verdadeiros.", avoid: "Usar uma categoria desejada como se fosse atual." },
          { label: "Rota", recommended: "Região, modalidade e disponibilidade reais.", avoid: "Inventar quilometragem ou disponibilidade total." },
        ]} />
        <p>Evite também “motorista para qualquer vaga”, promessas de segurança absoluta e listas de adjetivos. O recrutador precisa visualizar sua operação, não uma descrição impossível de verificar.</p>
        <p>Também vale separar disponibilidade de experiência. Ter disponibilidade para viajar não significa já ter trabalhado em longas rotas; são informações diferentes e devem aparecer em campos diferentes do currículo, com datas e condições corretas.</p>
      </section>

      <section className="space-y-4">
        <h2>Checklist final</h2>
        <BlogChecklist items={["Cabeçalho com contato atualizado.", "Resumo alinhado ao tipo de transporte buscado.", "Experiências em ordem e com tarefas objetivas.", "CNH, EAR e cursos conferidos.", "Rotas, cargas e veículos sem exageros.", "Disponibilidade informada apenas quando concreta."]} />
      </section>

      <section className="space-y-4">
        <h2>Quer adaptar o currículo à vaga?</h2>
        <p>Conheça os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para enviar seu currículo, informar a oportunidade e revisar uma versão ajustada antes de decidir o próximo passo.</p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>Preciso colocar MOPP?</h3>
        <p>Somente se você concluiu o curso e ele conversa com a vaga. Não apresente formação desejada como se já estivesse concluída.</p>
        <h3>Posso informar disponibilidade para viagens?</h3>
        <p>Sim, desde que seja concreta para viagens, turnos ou região. Se houver limite de dias ou distância, explique quando isso for relevante.</p>
        <h3>Devo colocar toda a quilometragem que já fiz?</h3>
        <p>Não é necessário. Prefira descrever rotas e tipos de operação que você consegue comprovar; não estime números para parecer mais experiente.</p>
      </section>
    </div>
  );
}
