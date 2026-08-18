import { ImageResponse } from "next/og";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogPostBySlug } from "@/lib/seo/blog";

export const blogArticleOpenGraphImageSize = {
  width: 1200,
  height: 630,
} as const;

const fallbackText = {
  "pt-BR": {
    title: "Applin",
    subtitle: "Currículo com IA e Score ATS",
  },
  "en-US": {
    title: "Applin",
    subtitle: "AI resume optimization and ATS score",
  },
  "es-ES": {
    title: "Applin",
    subtitle: "Currículum con IA y puntuación ATS",
  },
} as const satisfies Record<BlogLocale, { title: string; subtitle: string }>;

export function getBlogArticleOpenGraphFallback(locale: BlogLocale): { title: string; subtitle: string } {
  return fallbackText[locale];
}

interface RenderBlogArticleOpenGraphImageOptions {
  locale: BlogLocale;
  slug: string;
}

export function renderBlogArticleOpenGraphImage({ locale, slug }: RenderBlogArticleOpenGraphImageOptions): ImageResponse {
  const post = getBlogPostBySlug(locale, slug);
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  if (!post || post.status !== "published") {
    const fallback = getBlogArticleOpenGraphFallback(locale);

    return new ImageResponse(
      (
        <div style={containerStyle}>
          <div style={badgeStyle}>{labels.blogName}</div>
          <div style={titleStyle}>{fallback.title}</div>
          <div style={subtitleStyle}>{fallback.subtitle}</div>
        </div>
      ),
      blogArticleOpenGraphImageSize,
    );
  }

  return new ImageResponse(
    (
      <div style={containerStyle}>
        <div style={brandStyle}>applin</div>
        <div style={badgeStyle}>
          {labels.blogName} · {post.category}
        </div>
        <div style={titleStyle}>{post.title}</div>
      </div>
    ),
    blogArticleOpenGraphImageSize,
  );
}

const containerStyle = {
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: 28,
  padding: "76px",
  background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 55%, #f8fafc 100%)",
  color: "#0f172a",
  fontFamily: "Arial, sans-serif",
} as const;

const brandStyle = {
  fontSize: 40,
  fontWeight: 800,
  letterSpacing: "-0.04em",
  color: "#0f172a",
} as const;

const badgeStyle = {
  alignSelf: "flex-start",
  borderRadius: 999,
  background: "#0891b2",
  color: "white",
  padding: "12px 22px",
  fontSize: 28,
  fontWeight: 700,
} as const;

const titleStyle = {
  maxWidth: 920,
  fontSize: 66,
  fontWeight: 800,
  lineHeight: 1.05,
  letterSpacing: "-0.045em",
} as const;

const subtitleStyle = {
  fontSize: 34,
  color: "#475569",
  fontWeight: 600,
} as const;
