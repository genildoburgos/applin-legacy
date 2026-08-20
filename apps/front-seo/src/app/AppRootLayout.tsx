import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { GoogleAnalyticsTracker } from "@/components/providers/GoogleAnalyticsTracker";
import { AttributionProvider } from "@/components/providers/AttributionProvider";
import type { RouteHtmlLang } from "@/lib/seo/route-locale";
import { DEFAULT_THEME, THEME_EXPLICIT_STORAGE_KEY, THEME_PRESET, THEME_STORAGE_KEY } from "@/lib/theme";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const defaultOgImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "Applin - Currículo com IA e Score ATS" };

export const defaultMetadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin | Currículo com IA e Score ATS Grátis",
  description: "Adapte seu currículo para cada vaga com inteligência artificial e aumente sua compatibilidade com ATS.",
  openGraph: { title: "Applin | Currículo com IA e Score ATS Grátis", description: "Adapte seu currículo para cada vaga com inteligência artificial.", url: "/", type: "website", siteName: "Applin", locale: "pt_BR", images: [defaultOgImage] },
  twitter: { card: "summary_large_image", title: "Applin | Currículo com IA e Score ATS Grátis", description: "Adapte seu currículo para cada vaga com inteligência artificial.", images: [defaultOgImage] },
};

const themeInitializationScript = `(() => { const root = document.documentElement; try { const saved = localStorage.getItem('${THEME_STORAGE_KEY}'); const explicit = localStorage.getItem('${THEME_EXPLICIT_STORAGE_KEY}') === '1'; const dark = '${THEME_PRESET.OBSIDIAN}'; const light = '${THEME_PRESET.LIGHT}'; const theme = explicit && (saved === dark || saved === light) ? saved : '${DEFAULT_THEME}'; root.setAttribute('data-theme', theme); root.classList.toggle('dark', theme === dark); root.style.colorScheme = theme === dark ? 'dark' : 'light'; } catch { root.setAttribute('data-theme', '${DEFAULT_THEME}'); } })();`;

export default function AppRootLayout({ children, htmlLang }: { children: React.ReactNode; htmlLang: RouteHtmlLang }) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  return <html lang={htmlLang} suppressHydrationWarning data-theme={DEFAULT_THEME} data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="relative flex min-h-full flex-col selection:bg-primary/35 selection:text-foreground">
      <Script id="theme-initialization" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      {gaId && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" /><Script id="google-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});`}</Script></>}
      <ThemeProvider><TooltipProvider><Suspense fallback={null}><AttributionProvider /><GoogleAnalyticsTracker /></Suspense>{children}</TooltipProvider></ThemeProvider>
    </body>
  </html>;
}
