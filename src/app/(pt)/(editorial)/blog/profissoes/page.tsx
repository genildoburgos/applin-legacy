import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";
export const metadata: Metadata = buildBlogEditorialHubMetadata("profissoes");
export default function Page() { return <BlogEditorialHubPage id="profissoes" />; }
