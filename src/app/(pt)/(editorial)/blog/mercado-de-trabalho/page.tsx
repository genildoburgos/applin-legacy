import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";
export const metadata: Metadata = buildBlogEditorialHubMetadata("mercado-de-trabalho");
export default function Page() { return <BlogEditorialHubPage id="mercado-de-trabalho" />; }
