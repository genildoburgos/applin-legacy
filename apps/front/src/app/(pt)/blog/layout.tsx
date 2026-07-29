import type { ReactNode } from "react";
import BlogHeader from "@/components/blog/BlogHeader";
import Footer from "@/components/layout/Footer";

interface BlogLayoutProps {
  children: ReactNode;
}

export default function BlogLayout({ children }: BlogLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground blog-layout">
      <BlogHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
