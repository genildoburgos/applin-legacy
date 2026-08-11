import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function DoormanAccessControllerResume() {
  return <article className="space-y-10">
    <p>O currículo deve deixar claro se a experiência é de porteiro, controlador de acesso ou outra função. Descreva cadastro, controle de entrada e saída, ocorrências, atendimento, rondas, CFTV e escalas apenas quando essas atividades fizeram parte da rotina. Não transforme atribuições de vigilante em experiência que você não tem.</p>
    <section><h2>Porteiro, controlador de acesso e vigilante</h2><h3>Como diferenciar as funções</h3><h3>Ambiente, escala e público atendido</h3></section>
    <section><h2>Informações que não podem faltar</h2><h3>Cadastro, identificação e controle de entrada</h3><h3>Livro de ocorrências, rondas e CFTV</h3><h3>Atendimento e comunicação</h3></section>
    <BlogExampleBox title="Experiência antes e depois"><p>Bloco editorial reservado para três exemplos com fatos preservados.</p><p>Exemplo localizado para condomínio, empresa ou portaria.</p></BlogExampleBox>
    <section><h2>Adapte às exigências da vaga</h2><BlogChecklist items={["Confirmar quais atividades de controle de acesso a vaga pede.", "Separar cursos e licenças verdadeiros.", "Evitar atribuições de segurança que não foram exercidas."]} /></section>
    <section><h2>Erros, estrutura e perguntas frequentes</h2><h3>Lista de adjetivos e responsabilidades inventadas</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
