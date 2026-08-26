import type { Metadata } from "next";

const title = "Applin — Currículo com IA para a Vaga que Você Quer";
const description =
  "Adapte seu currículo para cada vaga com inteligência artificial. Gere uma versão otimizada, veja seu score ATS e baixe em PDF ou DOCX.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  alternates: { canonical: "https://applin.com.br/" },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  // Landing page — em construção.
  // Substitua este componente pelo template de LP quando estiver pronto.
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Applin
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        {description}
      </p>
      <a
        href="https://wa.me/558796561296"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow transition hover:bg-primary/90"
      >
        Falar no WhatsApp
      </a>
    </main>
  );
}
