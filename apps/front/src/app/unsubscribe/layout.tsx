import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cancelar Inscrição | Applin",
  description: "Fluxo de cancelamento de inscrição em e-mails do Applin.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function UnsubscribeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
