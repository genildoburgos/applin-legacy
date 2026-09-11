import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";
export const metadata: Metadata = buildBlogEditorialHubMetadata("carreira");
export default function Page() { return <BlogEditorialHubPage id="carreira" />; }
