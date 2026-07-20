import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feedback | Applin",
  description: "Fluxo de feedback de clientes Applin.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function FeedbackLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
