import { ImageResponse } from "next/og";
import { getBlogPostBySlug } from "@/lib/seo/blog";

export const alt = "Blog Applin";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface BlogArticleOpenGraphImageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BlogArticleOpenGraphImage({ params }: BlogArticleOpenGraphImageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug("es-ES", slug);

  if (!post || post.status !== "published") {
    return new ImageResponse(
      (
        <div style={containerStyle}>
          <div style={badgeStyle}>Blog Applin</div>
          <div style={titleStyle}>Applin</div>
          <div style={subtitleStyle}>Currículo com IA e Score ATS</div>
        </div>
      ),
      size,
    );
  }

  return new ImageResponse(
    (
      <div style={containerStyle}>
        <div style={brandStyle}>applin</div>
        <div style={badgeStyle}>Blog Applin · {post.category}</div>
        <div style={titleStyle}>{post.title}</div>
      </div>
    ),
    size,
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
