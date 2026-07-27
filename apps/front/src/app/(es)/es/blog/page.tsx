import { BlogIndexRoute, buildBlogHubMetadata } from "@/app/(pt)/blog/BlogRouteViews";

export const metadata = buildBlogHubMetadata("es-ES");

export default function SpanishBlogIndexPage() {
  return <BlogIndexRoute locale="es-ES" />;
}
