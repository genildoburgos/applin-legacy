import type { ReactNode } from "react";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

interface LocalizedBlogLayoutProps {
  children: ReactNode;
}

export default function EnglishBlogLayout({ children }: LocalizedBlogLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <RootHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
