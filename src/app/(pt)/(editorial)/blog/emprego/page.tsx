import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";
export const metadata: Metadata = buildBlogEditorialHubMetadata("emprego");
export default function Page() { return <BlogEditorialHubPage id="emprego" />; }
