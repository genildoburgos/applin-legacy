import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function SelectJobDescriptionKeywords() {
  return <article className="space-y-10">
    <p>Comece separando requisitos, atividades, ferramentas e comportamentos na descrição da vaga. Depois compare cada termo com sua experiência real e use somente o que consegue demonstrar. Adaptar o currículo não significa copiar o anúncio, repetir palavras artificialmente ou prometer domínio de algo que você não fez.</p>
    <section><h2>Para quem este guia serve</h2><h3>Candidatos em plataformas e ATS</h3><h3>Quando adaptar e quando não adaptar</h3></section>
    <section><h2>Diagnóstico antes de editar</h2><h3>O que a vaga pede</h3><h3>O que existe na trajetória</h3><h3>O que é relevante, verdadeiro e demonstrável</h3></section>
    <section><h2>Método para escolher termos</h2><h3>Requisitos, atividades, ferramentas e comportamentos</h3><h3>Sinônimos e naturalidade</h3><h3>Filtro de verdade antes de publicar</h3></section>
    <BlogExampleBox title="Exemplos práticos"><p>Bloco editorial reservado para antes/depois e perfis com mais ou menos experiência.</p><p>{/* Fase 2B: não reexplicar ATS, IA ou Gupy. */}Checklist de uma vaga real.</p></BlogExampleBox>
    <section><h2>O que evitar</h2><BlogChecklist items={["Não copiar a descrição inteira da vaga.", "Não usar keyword stuffing.", "Não apresentar ferramenta ou requisito sem evidência na trajetória."]} /></section>
    <section><h2>Perguntas frequentes</h2><h3>O que precisa aparecer no currículo?</h3><h3>O que pode ser resumido?</h3><h3>Como explicar a adaptação?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
