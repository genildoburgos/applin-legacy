import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getSeoRedirects } from "./src/lib/seo/redirects";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: path.resolve(configDir) },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.applin.com.br",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      ...getSeoRedirects(),
      { source: "/curriculos", destination: "/", permanent: true },
      { source: "/curriculos/login", destination: "/", permanent: true },
      { source: "/curriculos/cadastro", destination: "/", permanent: true },
      { source: "/curriculo-ats-gupy", destination: "/blog/como-passar-na-gupy-dicas-curriculo", permanent: true },
      { source: "/curriculo-programador-junior", destination: "/blog/curriculo-para-programador-junior", permanent: true },
      { source: "/curriculo-para-estagio", destination: "/blog/curriculo-para-estagio-como-fazer", permanent: true },
      { source: "/curriculo-primeiro-emprego", destination: "/blog/curriculo-primeiro-emprego-sem-experiencia", permanent: true },
      { source: "/curriculo-transicao-de-carreira", destination: "/blog/curriculo-para-transicao-de-carreira", permanent: true },
      { source: "/curriculo-em-ingles", destination: "/blog/como-fazer-curriculo-em-ingles", permanent: true },
    ];
  },
};

export default nextConfig;
