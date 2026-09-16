import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/checkout/", "/v1/"],
      },
    ],
    sitemap: "https://applin.com.br/sitemap.xml",
    host: "https://applin.com.br",
  };
}
