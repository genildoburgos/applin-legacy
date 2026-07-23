import type { ReactNode } from "react";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

interface BlogLayoutProps {
  children: ReactNode;
}

export default function BlogLayout({ children }: BlogLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <RootHeader />
      <main className="flex-1">{children}</main>
      <Footer hideCTA />
    </div>
  );
}
