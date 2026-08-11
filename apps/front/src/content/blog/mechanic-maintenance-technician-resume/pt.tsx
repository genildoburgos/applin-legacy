import { BlogChecklist, BlogExampleBox } from "../BlogContentBlocks";

export default function MechanicMaintenanceTechnicianResume() {
  return <article className="space-y-10">
    <p>O currículo de mecânico ou técnico de manutenção deve mostrar quais equipamentos, processos e ferramentas você realmente conheceu. Organize diagnóstico, manutenção preventiva ou corretiva, ordens de serviço, leitura técnica e segurança por contexto, sem presumir que experiência elétrica ou industrial seja universal.</p>
    <section><h2>Informações técnicas que não podem faltar</h2><h3>Equipamentos e ambientes</h3><h3>Diagnóstico e manutenção preventiva ou corretiva</h3><h3>Ordens de serviço, ferramentas e leitura técnica</h3></section>
    <section><h2>Resumo e experiência profissional</h2><h3>Modelo para experiência técnica</h3><h3>Modelo para entrada ou retorno</h3><h3>Ação, processo, contexto e evidência</h3></section>
    <BlogExampleBox title="Antes e depois"><p>Bloco editorial reservado para exemplos de diagnóstico e manutenção sem inventar resultados.</p><p>Exemplo localizado para mecânico ou técnico.</p></BlogExampleBox>
    <section><h2>Adaptação à vaga e habilidades</h2><BlogChecklist items={["Distinguir preventiva, corretiva e inspeção conforme a experiência.", "Citar ferramentas e sistemas realmente utilizados.", "Não presumir competências elétricas, industriais ou clínicas."]} /></section>
    <section><h2>Erros, estrutura e perguntas frequentes</h2><h3>Responsabilidades e certificações inventadas</h3><h3>Foto, páginas, informalidade e PDF/Word</h3></section>
  </article>;
}
