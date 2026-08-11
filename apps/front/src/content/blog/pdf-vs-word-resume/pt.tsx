import { BlogChecklist, BlogComparisonTable, BlogExampleBox } from "../BlogContentBlocks";

export default function PdfVsWordResume() {
  return <article className="space-y-10">
    <p>O formato correto é o que a vaga ou a plataforma solicita. PDF costuma preservar a apresentação quando o arquivo tem texto selecionável; DOCX pode ser necessário para edição ou importação. Confira nome, tamanho, abertura no celular e se o conteúdo pode ser selecionado antes de enviar.</p>
    <section><h2>Para quem este guia serve</h2><h3>Envio por arquivo</h3><h3>Preenchimento ou importação em ATS</h3></section>
    <section><h2>Como decidir entre PDF e Word</h2><h3>Seguir a instrução da vaga</h3><h3>Texto selecionável e legibilidade</h3><h3>Tamanho, nome e abertura no celular</h3></section>
    <BlogComparisonTable rows={[{ label: "PDF", recommended: "Quando preserva apresentação e tem texto selecionável.", avoid: "Arquivo escaneado ou imagem sem texto." }, { label: "DOCX", recommended: "Quando a vaga pede edição ou importação.", avoid: "Enviar formato diferente da instrução." }]} />
    <BlogExampleBox title="Como testar o arquivo"><p>Bloco editorial reservado para antes/depois, perfis e mini-checklist.</p><p>{/* Fase 2B: manter o guia informacional, sem vender PDF/DOCX. */}Teste de seleção de texto e abertura.</p></BlogExampleBox>
    <section><h2>Adaptação e erros comuns</h2><BlogChecklist items={["Ler a instrução de formato da vaga.", "Testar seleção de texto e abertura em outro dispositivo.", "Manter cópia de segurança e nome de arquivo claro."]} /></section>
    <section><h2>Perguntas frequentes</h2><h3>O que precisa aparecer no currículo?</h3><h3>O que pode ser resumido?</h3><h3>Como explicar o formato?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
