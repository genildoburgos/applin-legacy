import { BlogIndexRoute, buildBlogHubMetadata } from "@/app/blog/BlogRouteViews";

export const metadata = buildBlogHubMetadata("es-ES");

export default function SpanishBlogIndexPage() {
  return <BlogIndexRoute locale="es-ES" />;
}
