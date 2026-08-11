import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function ProductionAssistantResume() {
  return <article className="space-y-10">
    <p>O currículo de auxiliar de produção deve mostrar em que etapa da operação você atuou e quais processos conhecia. Linha, máquinas, inspeção, embalagem, abastecimento, 5S, qualidade e segurança entram quando fazem parte da experiência. Não invente volume, produtividade, certificações ou responsabilidades de operador.</p>
    <section><h2>O que recrutadores precisam entender</h2><h3>Linha, máquinas e abastecimento</h3><h3>Inspeção, embalagem e qualidade</h3><h3>5S e segurança</h3></section>
    <section><h2>Resumo e descrição da experiência</h2><h3>Modelo para quem já tem experiência</h3><h3>Modelo para entrada ou retorno</h3><h3>Ação, processo, contexto e evidência</h3></section>
    <BlogExampleBox title="Exemplos de produção"><p>Bloco editorial reservado para exemplo ruim, reescrita e exemplo localizado.</p><p>{/* Fase 2B: não adicionar métricas fabricadas. */}Mini-checklist da vaga real.</p></BlogExampleBox>
    <section><h2>Habilidades e adaptação</h2><BlogChecklist items={["Citar máquinas, processos e ferramentas que foram realmente usados.", "Relacionar qualidade e segurança a procedimentos observáveis.", "Remover números, cursos ou responsabilidades sem comprovação."]} /></section>
    <section><h2>Estrutura final, erros e FAQ</h2><h3>Currículo genérico e adjetivos soltos</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
