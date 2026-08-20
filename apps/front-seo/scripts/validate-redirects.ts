import { readFileSync } from "node:fs";

export interface RedirectRule { source: string; destination: string }
export function findRedirectChains(rules: readonly RedirectRule[]): string[] {
  const bySource = new Map(rules.map((rule) => [rule.source, rule.destination]));
  return rules.flatMap((rule) => bySource.has(rule.destination)
    ? [`${rule.source} -> ${rule.destination} -> ${bySource.get(rule.destination)}`]
    : []);
}
const source = readFileSync("src/lib/seo/redirects.ts", "utf8");
const rules = [...source.matchAll(/source:\s*"([^"]+)"[^\n]+destination:\s*"([^"]+)"/g)]
  .map((match) => ({ source: match[1], destination: match[2] }));
const chains = findRedirectChains(rules);
if (chains.length) throw new Error(`Chains de redirect detectadas:\n${chains.join("\n")}`);
console.log("Redirects sem chains.");
