import { readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const blogDir = path.join(rootDir, "src", "content", "blog");

async function getArticleFolders() {
  const entries = await readdir(blogDir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
}

async function updateManifest(folder) {
  const manifestPath = path.join(blogDir, folder, "manifest.ts");
  if (!existsSync(manifestPath)) {
    return;
  }

  let content = await readFile(manifestPath, "utf8");

  // Skip if already contains media/covers
  if (content.includes("coverHorizontal")) {
    console.log(`Skipping ${folder}: already has media settings.`);
    return;
  }

  // Regex to match translation title at 6-space indentation
  const titleRegex = /^([ ]{6})title:\s*"([^"]+)",/gm;
  
  let updated = false;
  content = content.replace(titleRegex, (match, indent, title) => {
    updated = true;
    return `${indent}title: "${title}",
${indent}media: {
${indent}  coverHorizontal: "/images/blog/articles/${folder}/cover-horizontal.webp",
${indent}  coverSquare: "/images/blog/articles/${folder}/cover-square.webp",
${indent}  coverAlt: "${title}",
${indent}},`;
  });

  if (updated) {
    await writeFile(manifestPath, content, "utf8");
    console.log(`Updated manifest for: ${folder}`);
  }
}

async function main() {
  const folders = await getArticleFolders();
  for (const folder of folders) {
    await updateManifest(folder);
  }
  console.log("All manifests updated.");
}

main().catch(console.error);
