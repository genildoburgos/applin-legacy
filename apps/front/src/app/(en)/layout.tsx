import type { Metadata } from "next";
import AppRootLayout, { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL("https://applin.com.br"),
};

export default function EnglishRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppRootLayout htmlLang="en-US">{children}</AppRootLayout>;
}
