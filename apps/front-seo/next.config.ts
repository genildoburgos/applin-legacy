import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: path.resolve(configDir) },
  images: { qualities: [75, 90] },
  async redirects() {
    return [
      { source: "/curriculos", destination: "/", permanent: true },
      { source: "/curriculos/login", destination: "/", permanent: true },
      { source: "/curriculos/cadastro", destination: "/", permanent: true },
      { source: "/lp/template-gratis", destination: "/curriculo-com-ia", permanent: true },
      { source: "/lp/template-gratis-obrigado", destination: "/curriculo-com-ia", permanent: true },
      { source: "/curriculo-ats-gupy", destination: "/", permanent: true },
      { source: "/curriculo-programador-junior", destination: "/", permanent: true },
      { source: "/curriculo-para-estagio", destination: "/", permanent: true },
      { source: "/curriculo-primeiro-emprego", destination: "/", permanent: true },
      { source: "/curriculo-transicao-de-carreira", destination: "/", permanent: true },
      { source: "/curriculo-em-ingles", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
