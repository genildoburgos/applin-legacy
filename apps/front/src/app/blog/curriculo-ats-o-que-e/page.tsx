import type { Metadata } from "next";
import Link from "next/link";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getBlogPostBySlug, getBlogPostUrl } from "@/lib/seo/blog";

function getArticlePost() {
  const articlePost = getBlogPostBySlug("curriculo-ats-o-que-e");

  if (!articlePost) {
    throw new Error("Blog post curriculo-ats-o-que-e not found");
  }

  return articlePost;
}

const post = getArticlePost();

export const metadata: Metadata = {
  title: post.title,
  description: post.description,
  alternates: {
    canonical: `/blog/${post.slug}`,
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: post.title,
    description: post.description,
    url: `/blog/${post.slug}`,
    type: "article",
    siteName: "Applin",
    locale: "pt_BR",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authors: [post.authorName],
    tags: [...post.tags],
  },
};

export default function CurriculoAtsArticlePage() {
  return (
    <main className="bg-white text-slate-950">
      <StructuredData data={buildBlogPostingStructuredData(post)} />
      <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <nav className="mb-8 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">Início</Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-slate-900">Blog</Link>
        </nav>

        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-700">Guia ATS</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">{post.title}</h1>
          <p className="mt-5 text-base text-slate-500">
            Por {post.authorName} · {post.readingTime} · Atualizado em {post.updatedAt}
          </p>
          <div className="mt-8 rounded-3xl border border-cyan-200 bg-cyan-50 p-6">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-800">Resposta rápida</p>
            <p className="mt-3 text-xl font-semibold leading-8 text-slate-900">{post.heroAnswer}</p>
          </div>
        </header>

        <div className="mt-12 space-y-10 text-lg leading-8 text-slate-700">
          <section>
            <h2 className="text-2xl font-bold text-slate-950">Como pensar em SEO e AEO para currículos</h2>
            <p className="mt-4">
              A lógica é parecida com conteúdo para mecanismos de busca: a informação principal vem primeiro, os termos importantes aparecem naturalmente e cada seção responde uma pergunta específica. Em vez de escrever para enganar o ATS, escreva para reduzir ambiguidade.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-950">Estrutura recomendada de baixo risco</h2>
            <ul className="mt-4 list-disc space-y-3 pl-6">
              <li>Use cargos, competências e ferramentas que realmente fazem parte da sua experiência.</li>
              <li>Prefira títulos simples: Resumo, Experiência, Formação, Competências, Projetos e Idiomas.</li>
              <li>Inclua resultados verificáveis quando existirem, como métricas, escopo, ferramentas e contexto.</li>
              <li>Evite rodapés complexos, texto em imagem e layouts que quebram a ordem de leitura.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-950">Checklist inicial para o Applin</h2>
            <p className="mt-4">
              No Applin, a base técnica do blog deve começar simples: rotas indexáveis, metadata única, canonical no domínio público, sitemap com páginas canônicas e JSON-LD coerente com o conteúdo visível. Depois, novos artigos podem seguir o mesmo modelo editorial.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-950">Perguntas frequentes</h2>
            <div className="mt-4 space-y-5">
              {post.faq.map((item) => (
                <div key={item.question} className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-950">{item.question}</h3>
                  <p className="mt-2 text-base leading-7">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <footer className="mt-12 rounded-3xl bg-slate-950 p-6 text-white">
          <h2 className="text-2xl font-bold">Quer testar seu currículo contra uma vaga real?</h2>
          <p className="mt-3 text-slate-300">Use o Applin para gerar preview, score ATS e uma versão otimizada do currículo.</p>
          <Link href="/canvas" className="mt-5 inline-flex rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200">
            Analisar currículo
          </Link>
        </footer>
        <link itemProp="mainEntityOfPage" href={getBlogPostUrl(post)} />
      </article>
    </main>
  );
}
