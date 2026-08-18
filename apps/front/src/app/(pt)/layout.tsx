import type { Metadata } from "next";
import AppRootLayout, { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL("https://applin.com.br"),
  robots: { index: false, follow: true },
};

export default function PortugueseRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppRootLayout htmlLang="pt-BR">{children}</AppRootLayout>;
}
