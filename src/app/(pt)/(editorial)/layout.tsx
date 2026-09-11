import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import RootHeader from "@/components/layout/RootHeader";
import FloatingAction from "@/components/common/FloatingAction";

export const metadata: Metadata = { metadataBase: new URL("https://applin.com.br") };

export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
