import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Applin - Otimização Profissional de Currículos e Carreira",
    short_name: "Applin",
    description: "Plataforma de otimização de currículos com inteligência artificial para aprovação em sistemas ATS.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#112640",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
