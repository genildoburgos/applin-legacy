import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Status do Pedido | Applin",
  description: "Acompanhe o status de entrega dos arquivos do seu pedido.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function PedidoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
