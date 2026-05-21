import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(configDir),
  },
  images: {
    qualities: [75, 90],
  },
  async redirects() {
    return [
      {
        source: '/curriculos',
        destination: '/',
        permanent: true,
      },
      {
        source: '/curriculos/login',
        destination: '/',
        permanent: true,
      },
      {
        source: '/curriculos/cadastro',
        destination: '/cadastro',
        permanent: true,
      },
      {
        source: '/curriculos/esqueci-senha',
        destination: '/esqueci-senha',
        permanent: true,
      },
      {
        source: '/curriculos/resetar-senha',
        destination: '/resetar-senha',
        permanent: true,
      }
    ];
  },
};

export default nextConfig;
