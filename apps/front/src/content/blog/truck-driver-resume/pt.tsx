import { BlogChecklist, BlogComparisonTable, BlogExampleBox } from "../BlogContentBlocks";

export default function TruckDriverResume() {
  return <article className="space-y-10">
    <p>O currículo de motorista de caminhão deve deixar claros veículo, carga, rota, documentação e procedimentos de segurança realmente conhecidos. Categoria de CNH, EAR e MOPP entram apenas quando verdadeiros e relevantes para a vaga. O texto final não deve inventar quilometragem, tipos de carga ou resultados.</p>
    <section><h2>O que recrutadores precisam entender sobre o motorista de carga</h2><h3>Veículo, tipo de carga e rota</h3><h3>Documentos, checklist e rastreamento</h3><h3>Segurança e disponibilidade</h3></section>
    <section><h2>Como escrever o resumo profissional</h2><h3>Experiência com caminhão ou carreta</h3><h3>Entrada, retorno ou experiência informal</h3></section>
    <BlogComparisonTable rows={[{ label: "Experiência", recommended: "Ação, veículo, carga e contexto real.", avoid: "Disponibilidade ou experiência sem evidência." }, { label: "Cursos", recommended: "Somente CNH, EAR e cursos comprovados.", avoid: "MOPP ou categoria não obtidos." }]} />
    <BlogExampleBox title="Exemplos de experiência"><p>Bloco editorial reservado para três exemplos antes/depois sem inventar quilometragem.</p><p>{/* Fase 2B: inserir exemplo localizado para caminhão ou carreta. */}Exemplo localizado.</p></BlogExampleBox>
    <section><h2>Como adaptar o currículo à vaga</h2><BlogChecklist items={["Marcar categoria, carga, rota e documentação exigidas.", "Conferir se cada curso ou licença é verdadeiro.", "Remover experiências que não ajudam a vaga específica."]} /></section>
    <section><h2>Erros, estrutura final e perguntas frequentes</h2><h3>Currículo genérico e números inventados</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
