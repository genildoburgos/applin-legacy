import type { Metadata } from "next";
import PortugueseRouteShell from "@/components/layout/PortugueseRouteShell";
import AppRootLayout, { defaultMetadata } from "../AppRootLayout";
import "../globals.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@/styles/coursespace-react-slick.css";

// PortugueseRouteShell renders the EditorialHeader and EditorialFooter for editorial routes.

export const metadata: Metadata = { ...defaultMetadata, metadataBase: new URL("https://applin.com.br"), robots: { index: true, follow: true } };

export default function PortugueseRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppRootLayout htmlLang="pt-BR"><PortugueseRouteShell>{children}</PortugueseRouteShell></AppRootLayout>;
}
