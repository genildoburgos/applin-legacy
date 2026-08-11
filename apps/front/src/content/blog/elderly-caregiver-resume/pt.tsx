import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function ElderlyCaregiverResume() {
  return <article className="space-y-10">
    <p>O currículo de cuidador de idosos deve apresentar rotinas e responsabilidades reais, como companhia, mobilidade, alimentação e acompanhamento. Diferencie cuidado cotidiano de atribuições clínicas, informe cursos verdadeiros e trate referências e experiência informal com clareza, sem prometer competências que dependam de formação específica.</p>
    <section><h2>O que recrutadores precisam entender</h2><h3>Rotina, mobilidade e companhia</h3><h3>Alimentação e acompanhamento</h3><h3>Limites de atuação e referências</h3></section>
    <section><h2>Resumo e experiência formal ou informal</h2><h3>Modelo para quem já tem experiência</h3><h3>Modelo para entrada ou retorno</h3><h3>Como apresentar cursos e referências verdadeiras</h3></section>
    <BlogExampleBox title="Exemplos de cuidado"><p>Bloco editorial reservado para antes/depois sem transformar cuidado cotidiano em atribuição clínica.</p><p>Exemplo localizado e checklist aplicável à vaga.</p></BlogExampleBox>
    <section><h2>Adaptação e habilidades</h2><BlogChecklist items={["Descrever rotinas que você realmente acompanhava.", "Separar formação, referências e experiência informal.", "Não atribuir procedimentos clínicos sem base comprovada."]} /></section>
    <section><h2>Erros, estrutura e perguntas frequentes</h2><h3>Promessas, cursos e responsabilidades inexistentes</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
