import type { Metadata } from "next";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialHeader from "@/components/editorial/EditorialHeader";
import AppRootLayout, { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

export const metadata: Metadata = { ...defaultMetadata, metadataBase: new URL("https://applin.com.br"), robots: { index: true, follow: true } };

export default function PortugueseRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppRootLayout htmlLang="pt-BR"><div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]"><EditorialHeader /><main className="flex-1">{children}</main><EditorialFooter /></div></AppRootLayout>;
}
