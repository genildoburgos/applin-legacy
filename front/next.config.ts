import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(configDir),
  },
  async redirects() {
    return [
      {
        source: '/cadastro',
        destination: '/curriculos/cadastro',
        permanent: true,
      },
      {
        source: '/login',
        destination: '/curriculos/login',
        permanent: true,
      },
      {
        source: '/modelos',
        destination: '/curriculos/modelos',
        permanent: true,
      },
      {
        source: '/planos',
        destination: '/curriculos/planos',
        permanent: true,
      },
      {
        source: '/planos/sucesso',
        destination: '/curriculos/planos/sucesso',
        permanent: true,
      },
      {
        source: '/planos/falha',
        destination: '/curriculos/planos/falha',
        permanent: true,
      },
      {
        source: '/planos/pendente',
        destination: '/curriculos/planos/pendente',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
