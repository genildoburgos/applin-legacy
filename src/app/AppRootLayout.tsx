import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { GoogleAnalyticsTracker } from "@/components/providers/GoogleAnalyticsTracker";
import type { RouteHtmlLang } from "@/lib/seo/route-locale";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const defaultOgImage = { url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Applin — Currículo com IA para a Vaga que Você Quer" };

export const defaultMetadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin — Currículo com IA para a Vaga que Você Quer",
  description: "Adapte seu currículo para cada vaga com inteligência artificial. Gere uma versão otimizada, veja seu score ATS e baixe em PDF ou DOCX.",
  openGraph: { title: "Applin — Currículo com IA para a Vaga que Você Quer", description: "Adapte seu currículo para cada vaga com inteligência artificial.", url: "https://applin.com.br/", type: "website", siteName: "Applin", locale: "pt_BR", images: [defaultOgImage] },
  twitter: { card: "summary_large_image", title: "Applin — Currículo com IA para a Vaga que Você Quer", description: "Adapte seu currículo para cada vaga com inteligência artificial.", images: [defaultOgImage] },
};

export default function AppRootLayout({ children, htmlLang }: { children: React.ReactNode; htmlLang: RouteHtmlLang }) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  return <html lang={htmlLang} data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="relative flex min-h-full flex-col selection:bg-primary/35 selection:text-foreground">
      {gaId && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" /><Script id="google-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});`}</Script></>}
      <GoogleAnalyticsTracker />
      {children}
    </body>
  </html>;
}
