export interface SeoRedirect {
  source: string;
  destination: string;
  statusCode: 301;
  basePath?: false;
}

export const STATIC_SEO_REDIRECTS: readonly SeoRedirect[] = [
  { source: "/blog", destination: "/", statusCode: 301 },
  { source: "/precos", destination: "/", statusCode: 301, basePath: false },
  { source: "/curriculo-com-ia", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/modelos", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/lp/template-gratis", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/lp/template-gratis-obrigado", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-usar-ia-para-fazer-curriculo", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-fazer-curriculo-simples-e-profissional", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
];

export function getSeoRedirects(): SeoRedirect[] {
  return [...STATIC_SEO_REDIRECTS];
}
