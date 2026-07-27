import { BlogIndexRoute, buildBlogHubMetadata } from "@/app/(pt)/blog/BlogRouteViews";

export const metadata = buildBlogHubMetadata("pt-BR");

export default function BlogIndexPage() {
  return <BlogIndexRoute locale="pt-BR" />;
}
