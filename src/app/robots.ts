import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { return { rules: [{ userAgent: "*", allow: "/" }], sitemap: "https://applin.com.br/sitemap.xml", host: "https://applin.com.br" }; }
