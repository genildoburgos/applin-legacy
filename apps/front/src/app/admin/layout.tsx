import type { Metadata } from "next";
import AdminAuthGate from "./AdminAuthGate";

export const metadata: Metadata = {
  title: "Painel Administrativo | Applin",
  description: "Área operacional restrita do Applin.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AdminAuthGate>{children}</AdminAuthGate>;
}
