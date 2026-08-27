import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "CourseSpace | Aprenda de um jeito diferente",
  description: "Uma landing page educacional migrada para o ecossistema Applin.",
  alternates: { canonical: "https://applin.com.br/coursespace" },
};

export default function CourseSpaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
