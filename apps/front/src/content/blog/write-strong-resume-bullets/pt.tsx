import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function WriteStrongResumeBullets() {
  return <article className="space-y-10">
    <p>Uma frase forte de experiência começa com uma ação específica e acrescenta processo ou ferramenta, contexto e evidência real quando existir. Reescreva tarefas vagas sem aumentar responsabilidade, inventar resultados ou repetir palavras-chave que não correspondem à sua trajetória.</p>
    <section><h2>Para quem este guia serve</h2><h3>Descrições vagas em qualquer profissão</h3><h3>Quando uma tarefa precisa de contexto</h3></section>
    <section><h2>Diagnóstico e método passo a passo</h2><h3>O que a vaga pede</h3><h3>Reunir, priorizar e reescrever</h3><h3>Verbo, processo, ferramenta, contexto e resultado real</h3></section>
    <BlogExampleBox title="Antes e depois de frases de experiência"><p>Bloco editorial reservado para exemplo operacional, administrativo e comercial.</p><p>Exemplos para perfil experiente e pouca experiência ou informalidade.</p></BlogExampleBox>
    <section><h2>Como adaptar para uma vaga real</h2><BlogChecklist items={["Selecionar requisitos compatíveis com o histórico.", "Usar verbos específicos sem aumentar o escopo.", "Revisar clareza, concisão, ortografia e verdade."]} /></section>
    <section><h2>O que evitar e perguntas frequentes</h2><h3>Keyword stuffing, justificativas e números inventados</h3><h3>O que precisa aparecer?</h3><h3>O que pode ser resumido?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
