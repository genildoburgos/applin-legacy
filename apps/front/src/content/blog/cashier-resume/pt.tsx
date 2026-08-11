import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function CashierResume() {
  return <article className="space-y-10">
    <p>O currículo de operador de caixa deve mostrar tarefas reais: abertura e fechamento, pagamentos, conferência, atendimento e uso de PDV. Sangria, prevenção de perdas e sistemas só devem aparecer quando fizeram parte da rotina. O foco é dar contexto à experiência, sem inventar metas ou responsabilidades.</p>
    <section><h2>Informações que não podem faltar</h2><h3>Abertura, fechamento e conferência</h3><h3>Pagamentos, sangria e prevenção de perdas</h3><h3>PDV, atendimento e ambiente de varejo</h3></section>
    <section><h2>Como escrever resumo e experiência</h2><h3>Resumo para quem já trabalhou no caixa</h3><h3>Resumo para quem está entrando ou retornando</h3><h3>Ação, processo, contexto e evidência</h3></section>
    <BlogExampleBox title="Antes e depois"><p>Bloco editorial reservado para um exemplo de atendimento ou fechamento de caixa mantendo os mesmos fatos.</p><p>Exemplo localizado para supermercado ou loja.</p></BlogExampleBox>
    <section><h2>Habilidades e adaptação à vaga</h2><BlogChecklist items={["Listar apenas sistemas e meios de pagamento realmente usados.", "Relacionar atendimento e organização às tarefas observáveis.", "Remover adjetivos genéricos e cursos inexistentes."]} /></section>
    <section><h2>Estrutura final e perguntas frequentes</h2><h3>Erros frequentes no currículo</h3><h3>Foto, páginas, informalidade e formato</h3></section>
  </article>;
}
