import Link from "next/link";

const categories = [
  ["Currículo", "#curriculo"], ["Carreira", "#carreira"], ["Emprego", "#emprego"],
  ["Profissões", "#profissoes"], ["Mercado de trabalho", "#mercado-de-trabalho"],
] as const;
const socials = [
  ["LinkedIn", "https://www.linkedin.com/company/applin-ia"], ["Instagram", "https://www.instagram.com/applin.ia/"],
  ["TikTok", "https://www.tiktok.com/@applin.ia"], ["YouTube", "https://www.youtube.com/@applin_ia"],
  ["Facebook", "https://www.facebook.com/applin.ia/"],
] as const;

export default function EditorialFooter() {
  return <footer className="border-t border-black/20 bg-[var(--editorial-header)] text-[var(--editorial-text-on-header)]">
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
      <section><h2 className="font-bold">Sobre o Applin</h2><p className="mt-3 text-sm leading-6">Publicação independente sobre carreira, empregabilidade e o mundo do trabalho.</p></section>
      <section><h2 className="font-bold">Categorias editoriais</h2><ul className="mt-2 space-y-1">{categories.map(([label, href]) => <li key={href}><Link className="text-sm underline-offset-4 hover:underline" href={`/${href}`}>{label}</Link></li>)}</ul></section>
      <section><h2 className="font-bold">Autor</h2><p className="mt-3 text-sm leading-6">Equipe editorial Applin, dedicada a orientações práticas e responsáveis para profissionais.</p><h2 className="mt-5 font-bold">Política editorial</h2><p className="mt-2 text-sm leading-6">Conteúdo apurado, atualizado e produzido com transparência de fontes.</p></section>
      <section><h2 className="font-bold">Informações</h2><ul className="mt-2 space-y-1 text-sm"><li><a href="mailto:contato@applin.com.br" className="hover:underline">Contato</a></li><li><Link href="/termos" className="hover:underline">Termos</Link></li><li><Link href="/privacidade" className="hover:underline">Privacidade</Link></li></ul>
        <h2 className="mt-5 font-bold">Redes sociais</h2><ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">{socials.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">{label}</a></li>)}</ul></section>
    </div>
    <p className="border-t border-black/20 px-4 py-4 text-center text-sm">© {new Date().getFullYear()} Applin</p>
  </footer>;
}
