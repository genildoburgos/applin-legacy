import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const REQUIRED_REDIRECT_SLUGS = ["curriculo-com-ia", "curriculo-simples-pronto"];

export function validateRedirectTargets(manifestSources) {
  for (const slug of REQUIRED_REDIRECT_SLUGS) {
    const published = manifestSources.some((source) =>
      source.includes(`slug: "${slug}"`) && /"pt-BR"\s*:\s*\{[\s\S]*?status:\s*"published"/.test(source),
    );
    if (!published) throw new Error(`Destino de redirect ausente ou não publicado no registry: ${slug}`);
  }
}

const blogDir = join(process.cwd(), "src/content/blog");
const sources = readdirSync(blogDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && readdirSync(join(blogDir, entry.name)).includes("manifest.ts"))
  .map((entry) => readFileSync(join(blogDir, entry.name, "manifest.ts"), "utf8"));
validateRedirectTargets(sources);
console.log("Redirect targets válidos.");
