import type { Metadata } from "next";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastContainer } from "@/components/shared/ToastContainer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Applin | Currículos Otimizados com IA",
  description: "Currículos adaptados para vagas específicas, com IA, ATS e preview fiel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased"
      style={{ ["--font-sans" as string]: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          {children}
          <ToastContainer />
        </TooltipProvider>
      </body>
    </html>
  );
}
