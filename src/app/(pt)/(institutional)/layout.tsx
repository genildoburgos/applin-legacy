import type { Metadata } from "next";

export const metadata: Metadata = { metadataBase: new URL("https://applin.com.br") };

export default function InstitutionalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
