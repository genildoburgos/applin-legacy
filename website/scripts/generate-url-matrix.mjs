import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const rows = [];
const legacyLocaleRedirects = [
  ["/es/blog/curriculum-auxiliar-administrativo", "es-ES", "administrative-assistant-resume", "/blog/curriculo-auxiliar-administrativo"],
  ["/en/blog/how-to-use-ai-to-write-a-resume", "en-US", "ai-resume-writing", "/blog/curriculo-com-ia"],
  ["/es/blog/como-usar-ia-para-crear-un-curriculum", "es-ES", "ai-resume-writing", "/blog/curriculo-com-ia"],
  ["/en/blog/what-is-an-ats-resume", "en-US", "ats-resume-basics", "/blog/curriculo-ats-o-que-e"],
  ["/es/blog/que-es-un-curriculum-ats", "es-ES", "ats-resume-basics", "/blog/curriculo-ats-o-que-e"],
  ["/en/blog/employment-gaps-on-resume", "en-US", "career-gap-resume", "/blog/como-explicar-lacuna-no-curriculo"],
  ["/es/blog/laguna-laboral-curriculum", "es-ES", "career-gap-resume", "/blog/como-explicar-lacuna-no-curriculo"],
  ["/en/blog/electrician-resume", "en-US", "electrician-resume", "/blog/curriculo-para-eletricista"],
  ["/es/blog/curriculum-electricista", "es-ES", "electrician-resume", "/blog/curriculo-para-eletricista"],
  ["/en/blog/resume-for-older-workers", "en-US", "older-worker-resume", "/blog/curriculo-para-profissionais-acima-de-50-anos"],
  ["/es/blog/curriculum-mayores-de-50", "es-ES", "older-worker-resume", "/blog/curriculo-para-profissionais-acima-de-50-anos"],
  ["/es/blog/curriculum-volver-al-mercado-laboral", "es-ES", "return-to-work-resume", "/blog/curriculo-para-voltar-ao-mercado-de-trabalho"],
  ["/en/blog/how-to-list-self-employment-on-resume", "en-US", "self-employed-resume", "/blog/como-colocar-trabalho-autonomo-no-curriculo"],
  ["/es/blog/trabajo-autonomo-en-curriculum", "es-ES", "self-employed-resume", "/blog/como-colocar-trabalho-autonomo-no-curriculo"],
  ["/en/blog/how-to-write-a-simple-professional-resume", "en-US", "simple-professional-resume", "/blog/curriculo-simples-pronto"],
  ["/es/blog/como-hacer-un-curriculum-simple-y-profesional", "es-ES", "simple-professional-resume", "/blog/curriculo-simples-pronto"],
];
for (const [source, locale, articleId, destination] of legacyLocaleRedirects) {
  rows.push({ source, locale, articleId, destination, status: 301, reason: "URL internacional consolidada em PT-BR" });
}
rows.push(
  { source: "/precos", locale: "pt-BR", articleId: "—", destination: "/", status: 301, reason: "Seção de preços removida" },
  { source: "/curriculo-com-ia", locale: "pt-BR", articleId: "—", destination: "/blog/curriculo-com-ia", status: 301, reason: "Conteúdo editorial" },
  { source: "/modelos", locale: "pt-BR", articleId: "—", destination: "/blog/curriculo-simples-pronto", status: 301, reason: "Conteúdo editorial" },
);
const header = "| URL original | Locale | articleId | URL destino | HTTP | Justificativa |\\n|---|---|---|---|---:|---|\\n";
mkdirSync(join(process.cwd(), "docs"), { recursive: true });
writeFileSync(join(process.cwd(), "docs/url-matrix.md"), header + rows.map((row) => `| ${row.source} | ${row.locale} | ${row.articleId} | ${row.destination} | ${row.status} | ${row.reason}|`).join("\\n") + "\\n");
console.log(`Matriz gerada com ${rows.length} URLs.`);
