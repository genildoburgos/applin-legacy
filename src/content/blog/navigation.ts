import { BLOG_HUBS } from "./hubs";

export interface BlogNavigationSection {
  label: string;
  href: string;
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = BLOG_HUBS.map((hub) => ({
  label: hub.label,
  href: hub.path,
}));
