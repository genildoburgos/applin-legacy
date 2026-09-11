import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";
export const metadata: Metadata = buildBlogEditorialHubMetadata("curriculo");
export default function Page() { return <BlogEditorialHubPage id="curriculo" />; }
