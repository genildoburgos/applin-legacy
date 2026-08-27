export const viewport = {
  themeColor: "#433763",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin | Currículo com IA e Score ATS",
  description: "Adapte seu currículo para cada vaga com inteligência artificial e aumente sua compatibilidade com ATS.",
  alternates: { canonical: "https://applin.com.br/landing-page" },
  openGraph: {
    title: "Applin | Currículo com IA e Score ATS",
    description: "Adapte seu currículo para cada vaga com inteligência artificial.",
    url: "https://applin.com.br/landing-page",
    type: "website",
  },
};

export default function LandingPageLayout({ children }) {
  return <>{children}</>;
}
