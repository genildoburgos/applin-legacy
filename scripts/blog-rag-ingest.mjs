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
    apiKey:
      process.env.BLOG_RAG_API_KEY ??
      process.env.NEXT_PUBLIC_PROJECT_API_KEY ??
      process.env.BLOG_RAG_ADMIN_TOKEN ??
      '',
    workspaceId:
      process.env.BLOG_RAG_WORKSPACE_ID ??
      process.env.NEXT_PUBLIC_WORKSPACE_ID ??
      '',
    statusFilter: 'published',
    batchSize: Number(process.env.BLOG_RAG_BATCH_SIZE ?? 25),
    skipExport: false,
  };
  for (const arg of argv) {
    if (arg === '--all') options.statusFilter = 'all';
    else if (arg === '--skip-export') options.skipExport = true;
    else if (arg.startsWith('--batch-size=')) options.batchSize = Number(arg.slice('--batch-size='.length));
    else if (arg.startsWith('--api=')) options.apiUrl = arg.slice('--api='.length).trim();
    else if (arg.startsWith('--key=')) options.apiKey = arg.slice('--key='.length).trim();
    else if (arg.startsWith('--token=')) options.apiKey = arg.slice('--token='.length).trim();
    else if (arg.startsWith('--workspace=')) options.workspaceId = arg.slice('--workspace='.length).trim();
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
  if (!options.apiKey) {
    throw new Error('Defina a Project API Key via BLOG_RAG_API_KEY, NEXT_PUBLIC_PROJECT_API_KEY ou --key=.');
  }
  if (!options.workspaceId) {
    throw new Error('Defina o Workspace ID via BLOG_RAG_WORKSPACE_ID, NEXT_PUBLIC_WORKSPACE_ID ou --workspace=.');
  }

  if (!options.skipExport) {
    runExport();
  }
  if (!existsSync(exportFile)) {
    throw new Error(`Arquivo de export não encontrado: ${exportFile}. Rode blog:rag-export primeiro.`);
  }

  const exported = JSON.parse(await readFile(exportFile, 'utf8'));
  const endpoint = new URL('/v1/products/applin/blog/ingestion', options.apiUrl).toString();
  const healthEndpoint = new URL('/health', options.apiUrl).toString();
  const healthResponse = await fetch(healthEndpoint);
  const healthText = await healthResponse.text();
  if (!healthResponse.ok) throw new Error(`API preflight failed (${healthResponse.status}): ${healthText}`);
  const health = JSON.parse(healthText);
  if (health.status !== 'ok' || health.postgres?.status !== 'up') throw new Error(`RAG preflight failed: ${healthText}`);
  if (!Number.isInteger(options.batchSize) || options.batchSize < 1 || options.batchSize > 100) throw new Error('BLOG_RAG_BATCH_SIZE must be an integer between 1 and 100.');
  const articlesToIngest = (Array.isArray(exported.articles) ? exported.articles : [])
    .filter((article) => options.statusFilter === 'all' || article.status === 'published');
  if (articlesToIngest.length === 0) throw new Error('Export contains no articles for the selected status filter.');
  process.stdout.write(`Preflight passed: ${articlesToIngest.length} articles, batch=${options.batchSize}.\n`);

  const headers = {
    'content-type': 'application/json',
    'authorization': `Bearer ${options.apiKey}`,
    'x-workspace-id': options.workspaceId,
  };

  for (let start = 0; start < articlesToIngest.length; start += options.batchSize) {
    const articles = articlesToIngest.slice(start, start + options.batchSize);
    const isFinalBatch = start + options.batchSize >= articlesToIngest.length;
    const body = JSON.stringify({
      articles,
      statusFilter: options.statusFilter,
      sweep: isFinalBatch,
      sweepArticleIds: isFinalBatch ? articlesToIngest.map((article) => article.articleId) : undefined,
    });
    process.stdout.write(`Ingesting batch ${start + 1}-${start + articles.length}: ${Buffer.byteLength(body)} bytes.\n`);
    const response = await fetch(endpoint, { method: 'POST', headers, body });
    const text = await response.text();
    if (!response.ok) throw new Error(`Ingest failed for batch ${start + 1}-${start + articles.length} (${response.status}): ${text}`);
    process.stdout.write(`Batch completed: ${text}\n`);
  }
  process.stdout.write('Ingest completed successfully.\n');
}

await main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
