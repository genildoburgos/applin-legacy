import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {
    root: path.resolve(configDir),
  },
  images: {
    qualities: [75, 90],
  },
  async redirects() {
    return [
      { source: "/", destination: "/canvas", permanent: true },
      { source: "/assistente", destination: "/canvas", permanent: true },
      { source: "/en/assistente", destination: "/canvas", permanent: true },
      { source: "/es/assistente", destination: "/canvas", permanent: true },
      // Legacy auth routes
      { source: '/curriculos', destination: '/', permanent: true },
      { source: '/curriculos/login', destination: '/', permanent: true },
      { source: '/curriculos/cadastro', destination: '/cadastro', permanent: true },
      { source: '/curriculos/esqueci-senha', destination: '/esqueci-senha', permanent: true },
      { source: '/curriculos/resetar-senha', destination: '/resetar-senha', permanent: true },
      { source: '/lp/template-gratis', destination: '/curriculo-com-ia', permanent: true },
      { source: '/lp/template-gratis-obrigado', destination: '/curriculo-com-ia', permanent: true },
      // Removed niche guide pages — consolidated into home
      { source: '/curriculo-ats-gupy', destination: '/', permanent: true },
      { source: '/curriculo-programador-junior', destination: '/', permanent: true },
      { source: '/curriculo-para-estagio', destination: '/', permanent: true },
      { source: '/curriculo-primeiro-emprego', destination: '/', permanent: true },
      { source: '/curriculo-transicao-de-carreira', destination: '/', permanent: true },
      { source: '/curriculo-em-ingles', destination: '/', permanent: true },
      // EN equivalents
      { source: '/en/ats-resume-checker', destination: '/en', permanent: true },
      { source: '/en/junior-developer-resume', destination: '/en', permanent: true },
      { source: '/en/internship-resume-guide', destination: '/en', permanent: true },
      { source: '/en/first-job-resume-guide', destination: '/en', permanent: true },
      { source: '/en/career-change-resume', destination: '/en', permanent: true },
      { source: '/en/english-resume-guide', destination: '/en', permanent: true },
      // ES equivalents
      { source: '/es/curriculum-ats-evaluador', destination: '/es', permanent: true },
      { source: '/es/curriculum-programador-junior', destination: '/es', permanent: true },
      { source: '/es/curriculum-para-pasantia', destination: '/es', permanent: true },
      { source: '/es/curriculum-primer-empleo', destination: '/es', permanent: true },
      { source: '/es/cambio-de-carrera-curriculum', destination: '/es', permanent: true },
      { source: '/es/curriculum-en-ingles', destination: '/es', permanent: true },
    ];
  },
};

export default nextConfig;
