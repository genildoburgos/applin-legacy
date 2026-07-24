import { BlogIndexRoute, buildBlogHubMetadata } from "@/app/blog/BlogRouteViews";

export const metadata = buildBlogHubMetadata("en-US");

export default function EnglishBlogIndexPage() {
  return <BlogIndexRoute locale="en-US" />;
}
