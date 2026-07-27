import { BlogIndexRoute, buildBlogHubMetadata } from "@/app/(pt)/blog/BlogRouteViews";

export const metadata = buildBlogHubMetadata("en-US");

export default function EnglishBlogIndexPage() {
  return <BlogIndexRoute locale="en-US" />;
}
