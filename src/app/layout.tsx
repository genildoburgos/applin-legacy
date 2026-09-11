import AppRootLayout, { defaultMetadata } from "./AppRootLayout";

export const metadata = defaultMetadata;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppRootLayout htmlLang="pt-BR">{children}</AppRootLayout>;
}
