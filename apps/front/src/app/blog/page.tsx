import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts, getBlogPostUrl } from "@/lib/seo/blog";

export const metadata: Metadata = {
  title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
  description:
    "Guias answer-first sobre currículo ATS, otimização com IA e carreira para candidatos que querem adaptar o currículo com clareza e estratégia.",
  alternates: {
    canonical: "/blog",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
    description:
      "Conteúdos práticos sobre currículo ATS, otimização com IA e preparação para vagas reais.",
    url: "/blog",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
  },
};

export default function BlogIndexPage() {
  return (
    <main className="bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Blog Applin</p>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Guias de currículo ATS com estrutura answer-first.</h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Uma base editorial enxuta para conteúdos orgânicos, preparada para SEO tradicional, AEO, metadados explícitos e schema markup em JSON-LD.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {blogPosts.map((post) => (
            <article key={post.slug} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-cyan-950/20">
              <p className="text-sm text-cyan-200">{post.readingTime} · Atualizado em {post.updatedAt}</p>
              <h2 className="mt-4 text-2xl font-semibold leading-tight">
                <Link href={`/blog/${post.slug}`} className="hover:text-cyan-200">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-4 text-slate-300">{post.excerpt}</p>
              <Link href={`/blog/${post.slug}`} className="mt-6 inline-flex font-semibold text-cyan-200 hover:text-cyan-100" aria-label={`Ler artigo: ${post.title}`}>
                Ler guia completo
              </Link>
              <link itemProp="url" href={getBlogPostUrl(post)} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
