import { blogArticleOpenGraphImageSize, renderBlogArticleOpenGraphImage } from "@/components/blog/BlogArticleOpenGraphImage";

export const metadataBase = new URL("https://applin.com.br");

export const alt = "Blog Applin";
export const size = blogArticleOpenGraphImageSize;
export const contentType = "image/png";

interface BlogArticleOpenGraphImageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BlogArticleOpenGraphImage({ params }: BlogArticleOpenGraphImageProps) {
  const { slug } = await params;
  return renderBlogArticleOpenGraphImage({ locale: "pt-BR", slug });
}
