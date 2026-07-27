import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const blogDir = path.join(rootDir, "src", "content", "blog");
const articleIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const localeFiles = {
  "pt-BR": "pt",
  "en-US": "en",
  "es-ES": "es",
};

function getArg(name) {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function getArticleId() {
  return getArg("article-id") || process.argv[2];
}

function parseLocales(value) {
  return (value || "pt-BR")
    .split(",")
    .map((locale) => locale.trim())
    .filter(Boolean);
}

function buildManifest(articleId, locales) {
  const cluster = getArg("cluster") || "ats-fundamentos";
  const contentRole = getArg("role") || "satellite";
  const priority = getArg("priority") || "A";
  const translations = locales
    .map((locale) => {
      const file = localeFiles[locale];
      return `    "${locale}": {
      contentLoader: () => import("./${file}").then((module) => module.default),
      slug: "${articleId}",
      status: "draft",
      title: "TODO: localized title",
      description: "TODO: localized meta description",
      excerpt: "TODO: localized excerpt",
      category: "TODO",
      cluster: "${cluster}",
      searchIntent: "informational",
      primaryQuestion: "TODO: localized primary search question",
      editorial: {
        source: "notion",
        notionPageId: "TODO_NOTION_PAGE_ID",
        priority: "${priority}",
        primaryKeyword: "TODO_PRIMARY_KEYWORD",
        secondaryKeywords: [],
        contentRole: "${contentRole}",
        parentPillarId: "TODO_PARENT_PILLAR_ID",
        targetMarket: "${locale === "pt-BR" ? "BR" : locale === "en-US" ? "US" : "LATAM"}",
      },
      commercialTarget: "/canvas",
      recommendedOn: [],
      relatedArticleIds: [],
      publishedAt: "2099-01-01",
      updatedAt: "2099-01-01",
      readingTime: "TODO min",
      authorName: "Genildo Burgos",
      heroAnswer: "TODO: visible answer-first summary. Keep draft until this is complete.",
      tags: [],
      keyTakeaways: [],
      sources: [],
    },`;
    })
    .join("\n");

  return `import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "${articleId}",
  translations: {
${translations}
  },
});
`;
}

function buildContent(locale) {
  return `import { BlogCallout, BlogChecklist } from "../BlogContentBlocks";

export default function BlogArticleContent() {
  return (
    <div className="space-y-8">
      <BlogCallout title="TODO">
        TODO: write the article body for ${locale}. Keep this translation as draft until reviewed.
      </BlogCallout>

      <section>
        <h2>TODO</h2>
        <p>TODO: replace this placeholder with complete, factual, reviewed content.</p>
      </section>

      <BlogChecklist
        title="TODO"
        items={[
          "TODO: checklist item",
        ]}
      />
    </div>
  );
}
`;
}

async function main() {
  const articleId = getArticleId();
  const locales = parseLocales(getArg("locales"));
  const cluster = getArg("cluster") || "ats-fundamentos";
  const contentRole = getArg("role") || "satellite";
  const priority = getArg("priority") || "A";

  if (!articleId || !articleIdPattern.test(articleId)) {
    throw new Error("Provide --article-id in kebab-case, for example: npm run blog:new -- --article-id=electrician-resume");
  }

  const invalidLocale = locales.find((locale) => !(locale in localeFiles));
  if (invalidLocale) {
    throw new Error(`Invalid locale "${invalidLocale}". Use one or more of: ${Object.keys(localeFiles).join(", ")}.`);
  }

  if (!articleIdPattern.test(cluster)) {
    throw new Error("Invalid --cluster. Use a kebab-case blog cluster id.");
  }

  if (!["pillar", "satellite"].includes(contentRole)) {
    throw new Error('Invalid --role. Use "pillar" or "satellite".');
  }

  if (!["A", "B", "C"].includes(priority)) {
    throw new Error('Invalid --priority. Use "A", "B" or "C".');
  }

  const folder = path.join(blogDir, articleId);
  if (existsSync(folder)) {
    throw new Error(`Blog article folder already exists: ${path.relative(rootDir, folder)}.`);
  }

  await mkdir(folder);
  await writeFile(path.join(folder, "manifest.ts"), buildManifest(articleId, locales));

  await Promise.all(
    locales.map((locale) => writeFile(path.join(folder, `${localeFiles[locale]}.tsx`), buildContent(locale))),
  );

  console.log(`Created ${path.relative(rootDir, folder)}.`);
  console.log("Next: fill the manifest/content, then run `npm run blog:sync`.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
