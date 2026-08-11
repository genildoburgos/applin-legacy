import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function SendResumeByWhatsapp() {
  return <article className="space-y-10">
    <p>Para enviar o currículo pelo WhatsApp, confirme a vaga, escreva uma mensagem curta, anexe o arquivo correto e use um nome fácil de identificar. Envie em horário adequado, revise o destinatário e evite compartilhar dados pessoais além do necessário. O artigo orienta candidatura, não fluxos internos do produto.</p>
    <section><h2>Antes de enviar</h2><h3>Confirmar vaga, destinatário e contexto</h3><h3>Revisar currículo e nome do arquivo</h3><h3>Escolher PDF ou formato solicitado</h3></section>
    <section><h2>Mensagem e método passo a passo</h2><h3>Saudação, vaga e apresentação</h3><h3>Anexo, horário e confirmação</h3><h3>Privacidade e segurança</h3></section>
    <BlogExampleBox title="Mensagens antes e depois"><p>Bloco editorial reservado para mensagem ruim, mensagem melhor e perfis com diferentes níveis de experiência.</p><p>{/* Fase 2B: não referenciar LPs ou fluxos comerciais do Applin. */}Checklist de envio pelo celular.</p></BlogExampleBox>
    <section><h2>Erros comuns</h2><BlogChecklist items={["Enviar sem confirmar se a vaga é real.", "Usar nome de arquivo genérico ou anexo errado.", "Expor documentos e dados pessoais desnecessários."]} /></section>
    <section><h2>Perguntas frequentes</h2><h3>O que precisa aparecer no currículo?</h3><h3>O que pode ser resumido?</h3><h3>Como explicar a experiência?</h3><h3>Quando atualizar?</h3></section>
  </article>;
}
