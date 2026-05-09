import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastContainer } from "@/components/shared/ToastContainer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { DEFAULT_THEME, THEME_PRESET, THEME_STORAGE_KEY } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Applin | Currículos Otimizados com IA",
  description: "Currículos adaptados para vagas específicas, com IA, ATS e preview fiel.",
};

const themeInitializationScript = `
(() => {
  const STORAGE_KEY = '${THEME_STORAGE_KEY}';
  const DEFAULT_THEME = '${DEFAULT_THEME}';
  const root = document.documentElement;
  const isValidTheme = (theme) =>
    theme === '${THEME_PRESET.OBSIDIAN}' ||
    theme === '${THEME_PRESET.LIGHT}' ||
    theme === '${THEME_PRESET.SYSTEM}';

  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    const preference = isValidTheme(savedTheme) ? savedTheme : DEFAULT_THEME;
    const resolvedTheme =
      preference === '${THEME_PRESET.SYSTEM}'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? '${THEME_PRESET.OBSIDIAN}' : '${THEME_PRESET.LIGHT}')
        : preference;

    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('dark', resolvedTheme === '${THEME_PRESET.OBSIDIAN}');
    root.style.colorScheme = resolvedTheme === '${THEME_PRESET.OBSIDIAN}' ? 'dark' : 'light';
  } catch {
    root.setAttribute('data-theme', DEFAULT_THEME);
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      data-theme={DEFAULT_THEME}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitializationScript}
        </Script>
      </head>
      <body className="relative flex min-h-full flex-col selection:bg-primary/35 selection:text-foreground">
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <ToastContainer />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
