import { BlogChecklist, BlogComparisonTable, BlogExampleBox } from "../BlogContentBlocks";

export default function RetailSalespersonResume() {
  return <article className="space-y-10">
    <p>O currículo de vendedor de loja deve explicar como você atendia, entendia necessidades, apresentava produtos, cuidava do estoque e acompanhava o pós-venda. Metas, ticket, CRM e resultados só entram quando conhecidos e comprováveis. Uma boa descrição mostra o trabalho sem transformar a trajetória em promessa comercial.</p>
    <section><h2>O que destacar na experiência comercial</h2><h3>Abordagem e atendimento</h3><h3>Estoque, reposição e pós-venda</h3><h3>Metas e resultados reais</h3></section>
    <section><h2>Resumo profissional e experiência</h2><h3>Modelo para vendedor experiente</h3><h3>Modelo para pouca experiência</h3><h3>Ação, processo, contexto e evidência</h3></section>
    <BlogComparisonTable rows={[{ label: "Resultado", recommended: "Descrever impacto observável ou meta conhecida.", avoid: "Inventar percentual ou faturamento." }, { label: "Habilidade", recommended: "Atendimento, estoque ou CRM realmente usados.", avoid: "Lista de adjetivos sem contexto." }]} />
    <BlogExampleBox title="Exemplos de vendas sem inventar metas"><p>Bloco editorial reservado para antes/depois com os mesmos fatos.</p><p>{/* Fase 2B: diferenciar exemplos de resultados sem números da pauta 22. */}Exemplo localizado.</p></BlogExampleBox>
    <section><h2>Adaptação, erros e checklist</h2><BlogChecklist items={["Separar requisitos da vaga daquilo que você realmente fez.", "Usar termos comerciais somente quando correspondem à experiência.", "Revisar estoque, atendimento, pós-venda e ferramentas antes do envio."]} /></section>
    <section><h2>Perguntas frequentes</h2><h3>Precisa colocar foto?</h3><h3>Quantas páginas usar?</h3><h3>Como escrever sem carteira assinada?</h3><h3>PDF ou Word?</h3></section>
  </article>;
}
