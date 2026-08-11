import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function DescribeActualJobDuties() {
  return <article className="space-y-10">
    <p>Quando o nome do cargo é genérico, descreva a função com tarefas, contexto, ferramentas, público, frequência e escopo comprováveis. O objetivo não é trocar o cargo registrado nem aumentar sua senioridade, mas ajudar o recrutador a entender o trabalho que você realmente fazia.</p>
    <section><h2>Para quem este guia serve</h2><h3>Ajudante, auxiliar e serviços gerais</h3><h3>Quando adaptar o currículo</h3></section>
    <section><h2>Diagnóstico antes de editar</h2><h3>O que a vaga pede</h3><h3>O que já existe na trajetória</h3><h3>O que é relevante, verdadeiro e demonstrável</h3></section>
    <section><h2>Método passo a passo</h2><h3>Reunir informações</h3><h3>Priorizar por relevância e recência</h3><h3>Reescrever sem aumentar responsabilidade</h3></section>
    <BlogExampleBox title="Exemplos práticos"><p>Bloco editorial reservado para antes/depois, perfil experiente e pouca experiência ou informalidade.</p><p>{/* Fase 2B: manter cargo, escopo e fatos verificáveis. */}Mini-checklist da vaga real.</p></BlogExampleBox>
    <section><h2>Como adaptar e o que evitar</h2><BlogChecklist items={["Comparar palavras e requisitos com evidências do histórico.", "Resumir o que não ajuda a vaga.", "Evitar promessas, justificativas longas, números estimados e exposição desnecessária."]} /></section>
    <section><h2>Checklist final e perguntas frequentes</h2><h3>Clareza, aderência, legibilidade e verdade</h3><h3>O que precisa aparecer?</h3><h3>Como explicar em entrevista?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
