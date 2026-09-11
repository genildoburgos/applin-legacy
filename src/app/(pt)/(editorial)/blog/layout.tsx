import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { metadataBase: new URL("https://applin.com.br") };

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <div className="blog-layout">{children}</div>;
}
