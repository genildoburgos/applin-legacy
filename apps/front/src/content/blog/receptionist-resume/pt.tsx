import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function ReceptionistResume() {
  return <article className="space-y-10">
    <p>O currículo de recepcionista fica mais claro quando mostra o contexto e os canais usados na rotina. Informe atendimento presencial, telefone ou WhatsApp, agenda, cadastro, documentos, sistemas, caixa e idiomas somente quando essas tarefas fizeram parte da experiência e conversam com a vaga desejada.</p>
    <section><h2>Adapte o currículo ao contexto da recepção</h2><h3>Clínica, hotel, condomínio ou escritório</h3><h3>Presencial, telefone, WhatsApp e agenda</h3><h3>Cadastro, documentos, sistemas e idiomas</h3></section>
    <section><h2>Resumo e experiência profissional</h2><h3>Modelo para quem já tem experiência</h3><h3>Modelo para entrada ou retorno</h3><h3>Ação, processo, contexto e evidência real</h3></section>
    <BlogExampleBox title="Exemplos de atendimento"><p>Bloco editorial reservado para três exemplos antes/depois preservando os fatos.</p><p>Exemplo localizado para recepção clínica, hoteleira ou administrativa.</p></BlogExampleBox>
    <section><h2>Habilidades e checklist de adaptação</h2><BlogChecklist items={["Relacionar canal, agenda e sistema às tarefas verdadeiras.", "Separar recepção de atribuições administrativas que não foram exercidas.", "Remover adjetivos e cursos sem evidência."]} /></section>
    <section><h2>Erros, estrutura e perguntas frequentes</h2><h3>Currículo genérico e excesso de dados pessoais</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
