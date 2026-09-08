import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const exportFile = path.join(projectRoot, 'dist', 'blog-rag', 'blog-articles.json');

function parseCliOptions(argv) {
  const options = {
    apiUrl: process.env.BLOG_RAG_INGEST_API_URL ?? '',
    adminToken: process.env.BLOG_RAG_ADMIN_TOKEN ?? '',
    statusFilter: 'published',
    skipExport: false,
  };
  for (const arg of argv) {
    if (arg === '--all') options.statusFilter = 'all';
    else if (arg === '--skip-export') options.skipExport = true;
    else if (arg.startsWith('--api=')) options.apiUrl = arg.slice('--api='.length).trim();
    else if (arg.startsWith('--token=')) options.adminToken = arg.slice('--token='.length).trim();
  }
  return options;
}

function runExport() {
  const result = spawnSync(process.execPath, [path.join(__dirname, 'blog-rag-export.mjs')], {
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error('Falha ao exportar artigos do blog.');
  }
}

async function main() {
  const options = parseCliOptions(process.argv.slice(2));

  if (!options.apiUrl) {
    throw new Error('Defina a URL da API via BLOG_RAG_INGEST_API_URL ou --api=.');
  }
  if (!options.adminToken) {
    throw new Error('Defina o token admin via BLOG_RAG_ADMIN_TOKEN ou --token=.');
  }

  if (!options.skipExport) {
    runExport();
  }
  if (!existsSync(exportFile)) {
    throw new Error(`Arquivo de export não encontrado: ${exportFile}. Rode blog:rag-export primeiro.`);
  }

  const exported = JSON.parse(await readFile(exportFile, 'utf8'));
  const endpoint = new URL('/blog/rag/ingest', options.apiUrl).toString();

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-admin-token': options.adminToken,
    },
    body: JSON.stringify({
      articles: exported.articles,
      statusFilter: options.statusFilter,
    }),
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Ingestão falhou (${response.status}): ${text}`);
  }

  process.stdout.write(`Ingestão concluída: ${text}\n`);
}

await main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
