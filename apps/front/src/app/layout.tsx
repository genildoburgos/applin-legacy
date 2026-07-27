import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastContainer } from "@/components/shared/ToastContainer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import { I18nProvider } from "@/components/providers/I18nProvider";
import { FloatingCanvasButton } from "@/components/shared/FloatingCanvasButton";
import { GoogleAnalyticsTracker } from "@/components/providers/GoogleAnalyticsTracker";
import { AttributionProvider } from "@/components/providers/AttributionProvider";
import { APPLIN_PATHNAME_HEADER, getRouteHtmlLang } from "@/lib/seo/route-locale";
import { DEFAULT_THEME, THEME_EXPLICIT_STORAGE_KEY, THEME_PRESET, THEME_STORAGE_KEY } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const defaultOgImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin | Currículos Otimizados com IA",
  description: "Currículos adaptados para vagas específicas, com IA, ATS e preview fiel.",
  openGraph: {
    title: "Applin | Currículos Otimizados com IA",
    description: "Currículos adaptados para vagas específicas, com IA, ATS e preview fiel.",
    url: "/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Applin | Currículos Otimizados com IA",
    description: "Currículos adaptados para vagas específicas, com IA, ATS e preview fiel.",
    images: [defaultOgImage],
  },
};

const themeInitializationScript = `
(() => {
  const STORAGE_KEY = '${THEME_STORAGE_KEY}';
  const EXPLICIT_STORAGE_KEY = '${THEME_EXPLICIT_STORAGE_KEY}';
  const DEFAULT_THEME = '${DEFAULT_THEME}';
  const DARK_THEME = '${THEME_PRESET.OBSIDIAN}';
  const LIGHT_THEME = '${THEME_PRESET.LIGHT}';
  const root = document.documentElement;
  const isValidTheme = (theme) =>
    theme === DARK_THEME ||
    theme === LIGHT_THEME;

  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    const hasExplicitPreference = window.localStorage.getItem(EXPLICIT_STORAGE_KEY) === '1';
    const resolvedTheme =
      hasExplicitPreference && isValidTheme(savedTheme) ? savedTheme : DEFAULT_THEME;

    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('dark', resolvedTheme === DARK_THEME);
    root.style.colorScheme = resolvedTheme === DARK_THEME ? 'dark' : 'light';
  } catch {
    root.setAttribute('data-theme', DEFAULT_THEME);
    root.classList.toggle('dark', DEFAULT_THEME === DARK_THEME);
    root.style.colorScheme = DEFAULT_THEME === DARK_THEME ? 'dark' : 'light';
  }
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const requestHeaders = await headers();
  const pathname = requestHeaders.get(APPLIN_PATHNAME_HEADER) ?? "/";
  const htmlLang = getRouteHtmlLang(pathname);

  return (
    <html
      lang={htmlLang}
      suppressHydrationWarning
      data-theme={DEFAULT_THEME}
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1617947243547979"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className="relative flex min-h-full flex-col selection:bg-primary/35 selection:text-foreground">
        <Script
          id="theme-initialization"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
        />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', { send_page_view: false });
              `}
            </Script>
          </>
        )}
        <ThemeProvider>
          <I18nProvider>
            <PostHogProvider>
              <TooltipProvider>
                <Suspense fallback={null}>
                  <AttributionProvider />
                  <GoogleAnalyticsTracker />
                </Suspense>
                {children}
                <Suspense fallback={null}>
                  <FloatingCanvasButton />
                </Suspense>
                <ToastContainer />
              </TooltipProvider>
            </PostHogProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
