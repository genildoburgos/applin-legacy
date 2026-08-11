import { BlogChecklist, BlogComparisonTable, BlogExampleBox } from "../BlogContentBlocks";

export default function ResumeResultsWithoutNumbers() {
  return <article className="space-y-10">
    <p>Você pode demonstrar impacto sem inventar percentuais usando escopo, frequência, complexidade, qualidade, autonomia, confiança e mudanças observáveis. O currículo deve explicar o que mudou ou qual responsabilidade foi exercida com uma afirmação que você consiga sustentar em uma conversa.</p>
    <section><h2>Para quem este guia serve</h2><h3>Profissionais que não mediam indicadores</h3><h3>Quando o resultado qualitativo é verificável</h3></section>
    <section><h2>Diagnóstico e método</h2><h3>O que a vaga pede</h3><h3>Escopo, frequência e complexidade</h3><h3>Qualidade, autonomia, confiança e antes/depois</h3></section>
    <BlogComparisonTable rows={[{ label: "Evidência", recommended: "Escopo, processo e mudança observável.", avoid: "Percentual estimado apresentado como fato." }, { label: "Frase", recommended: "Ação e contexto que podem ser explicados.", avoid: "Resultado genérico ou promessa." }]} />
    <BlogExampleBox title="Exemplos sem números"><p>Bloco editorial reservado para antes/depois, perfil experiente e experiência informal.</p><p>{/* Fase 2B: não duplicar a pauta 21; concentrar em impacto qualitativo. */}Mini-checklist aplicável a uma vaga.</p></BlogExampleBox>
    <section><h2>Adaptação e filtro de verdade</h2><BlogChecklist items={["Separar o que foi feito do que foi apenas esperado.", "Descrever qualidade, frequência ou complexidade sem exagero.", "Remover números que não podem ser comprovados."]} /></section>
    <section><h2>O que evitar e perguntas frequentes</h2><h3>Promessas, métricas inventadas e justificativas longas</h3><h3>O que precisa aparecer?</h3><h3>Como explicar em entrevista?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
