import fs from "node:fs";
import path from "node:path";

describe("editorial article integration", () => {
  it("retains editorial elements and removes product blocks", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "BlogArticleLayout.tsx"), "utf8");
    expect(source).toContain("blog-layout");
    expect(source).toContain("BlogBreadcrumb");
    expect(source).toContain("RelatedBlogPosts");
    expect(source).toContain("BlogAuthorCard");
    expect(source).not.toMatch(/BlogArticleCta|BlogArticleBlocks|BlogProductBanner|BlogProductGuide/);
    const layout = fs.readFileSync(path.resolve(__dirname, "../../app/(pt)/(editorial)/layout.tsx"), "utf8");
    expect(layout).toContain("RootHeader");
    expect(layout).toContain("Footer");
    expect(layout).not.toContain("EditorialHeader");
    expect(layout).not.toContain("EditorialFooter");
  });
});
