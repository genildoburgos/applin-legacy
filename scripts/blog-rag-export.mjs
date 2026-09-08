import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const blogDir = path.join(projectRoot, 'src', 'content', 'blog');
const defaultOutputFile = path.join(projectRoot, 'dist', 'blog-rag', 'blog-articles.json');

const LOCALE = 'pt-BR';
const CONTENT_FILE = 'pt.tsx';
const MANIFEST_FILE = 'manifest.ts';

function parseCliOptions(argv) {
  const options = { outputFile: defaultOutputFile, pretty: false };
  for (const arg of argv) {
    if (arg === '--pretty') {
      options.pretty = true;
      continue;
    }
    if (arg.startsWith('--out=')) {
      const value = arg.slice('--out='.length).trim();
      if (value) {
        options.outputFile = path.resolve(projectRoot, value);
      }
    }
  }
  return options;
}

async function listArticleDirectories() {
  const entries = await readdir(blogDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && existsSync(path.join(blogDir, entry.name, MANIFEST_FILE)))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'en'));
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripScaffolding(source) {
  // Remove import lines and everything up to the opening of the returned JSX,
  // then drop the trailing `);\n}` that closes the component.
  let text = source.replace(/^\s*import[^\n]*\n/gm, '');
  const returnMatch = text.match(/return\s*\(/);
  if (returnMatch) {
    text = text.slice(returnMatch.index + returnMatch[0].length);
  }
  const lastParen = text.lastIndexOf(');');
  if (lastParen !== -1) {
    text = text.slice(0, lastParen);
  }
  return text;
}

// Walk the JSX character by character, emitting only human-readable text:
// literal JSX text nodes and the contents of string/template expressions.
// Tags, props, keys and object/array expressions are discarded.
function extractPlainText(tsxSource) {
  const source = stripScaffolding(tsxSource);
  const output = [];
  let index = 0;
  const length = source.length;

  while (index < length) {
    const char = source[index];

    if (char === '<') {
      index = source.indexOf('>', index);
      if (index === -1) break;
      index += 1;
      output.push(' ');
      continue;
    }

    if (char === '{') {
      const { text, nextIndex } = readExpressionText(source, index);
      if (text) output.push(` ${text} `);
      else output.push(' ');
      index = nextIndex;
      continue;
    }

    output.push(char);
    index += 1;
  }

  const decoded = decodeHtmlEntities(output.join(''));
  return decoded.replace(/\s+/g, ' ').trim();
}

// Reads a balanced {...} expression starting at `startIndex` (which points at '{').
// Returns the concatenated contents of any top-level string/template literals
// found inside, so `{"a"}` and {`b`} contribute text while `{items.map(...)}`
// contributes nothing.
function readExpressionText(source, startIndex) {
  let depth = 0;
  let index = startIndex;
  const collected = [];
  const length = source.length;

  while (index < length) {
    const char = source[index];

    if (char === '{') {
      depth += 1;
      index += 1;
      continue;
    }

    if (char === '}') {
      depth -= 1;
      index += 1;
      if (depth === 0) break;
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      const { literal, nextIndex } = readStringLiteral(source, index, char);
      collected.push(literal);
      index = nextIndex;
      continue;
    }

    index += 1;
  }

  return { text: collected.join(' ').trim(), nextIndex: index };
}

function readStringLiteral(source, startIndex, quote) {
  let index = startIndex + 1;
  const chars = [];
  const length = source.length;

  while (index < length) {
    const char = source[index];
    if (char === '\\') {
      chars.push(source[index + 1] ?? '');
      index += 2;
      continue;
    }
    if (char === quote) {
      index += 1;
      break;
    }
    chars.push(char);
    index += 1;
  }

  return { literal: chars.join(''), nextIndex: index };
}

function readManifestField(manifestSource, field) {
  const pattern = new RegExp(`(?:^|[\\s{,])${field}\\s*:\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)')`, 'm');
  const match = manifestSource.match(pattern);
  if (!match) return undefined;
  const raw = match[1] ?? match[2] ?? '';
  return raw.replace(/\\"/g, '"').replace(/\\'/g, "'").trim();
}

function readManifestStringArray(manifestSource, field) {
  const pattern = new RegExp(`(?:^|[\\s{,])${field}\\s*:\\s*\\[([\\s\\S]*?)\\]`, 'm');
  const match = manifestSource.match(pattern);
  if (!match) return [];
  return Array.from(match[1].matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g))
    .map((item) => (item[1] ?? item[2] ?? '').replace(/\\"/g, '"').replace(/\\'/g, "'").trim())
    .filter(Boolean);
}

function readFaqItems(manifestSource) {
  const faqBlockMatch = manifestSource.match(/faq\s*:\s*\[([\s\S]*?)\]\s*,\s*(?:sources|media|persona|status|\})/);
  if (!faqBlockMatch) return [];
  const items = [];
  const itemRegex = /\{\s*question\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')\s*,\s*answer\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g;
  for (const match of faqBlockMatch[1].matchAll(itemRegex)) {
    const question = (match[1] ?? match[2] ?? '').replace(/\\"/g, '"').trim();
    const answer = (match[3] ?? match[4] ?? '').replace(/\\"/g, '"').trim();
    if (question && answer) {
      items.push({ question, answer });
    }
  }
  return items;
}

async function buildArticleExport(articleDirName) {
  const manifestPath = path.join(blogDir, articleDirName, MANIFEST_FILE);
  const contentPath = path.join(blogDir, articleDirName, CONTENT_FILE);

  const manifestSource = await readFile(manifestPath, 'utf8');

  const articleId = readManifestField(manifestSource, 'articleId') ?? articleDirName;
  const status = readManifestField(manifestSource, 'status') ?? 'draft';

  const body = existsSync(contentPath) ? extractPlainText(await readFile(contentPath, 'utf8')) : '';

  const keyTakeaways = readManifestStringArray(manifestSource, 'keyTakeaways');
  const tags = readManifestStringArray(manifestSource, 'tags');
  const secondaryKeywords = readManifestStringArray(manifestSource, 'secondaryKeywords');
  const relatedArticleIds = readManifestStringArray(manifestSource, 'relatedArticleIds');
  const faq = readFaqItems(manifestSource);

  return {
    articleId,
    locale: LOCALE,
    slug: readManifestField(manifestSource, 'slug'),
    status,
    title: readManifestField(manifestSource, 'title'),
    type: readManifestField(manifestSource, 'type') ?? 'article',
    description: readManifestField(manifestSource, 'description'),
    excerpt: readManifestField(manifestSource, 'excerpt'),
    heroAnswer: readManifestField(manifestSource, 'heroAnswer'),
    primaryQuestion: readManifestField(manifestSource, 'primaryQuestion'),
    category: readManifestField(manifestSource, 'category'),
    cluster: readManifestField(manifestSource, 'cluster'),
    searchIntent: readManifestField(manifestSource, 'searchIntent'),
    contentRole: readManifestField(manifestSource, 'contentRole'),
    primaryKeyword: readManifestField(manifestSource, 'primaryKeyword'),
    secondaryKeywords,
    tags,
    keyTakeaways,
    faq,
    relatedArticleIds,
    authorName: readManifestField(manifestSource, 'authorName'),
    publishedAt: readManifestField(manifestSource, 'publishedAt'),
    updatedAt: readManifestField(manifestSource, 'updatedAt'),
    body,
  };
}

async function main() {
  const options = parseCliOptions(process.argv.slice(2));
  const articleDirectories = await listArticleDirectories();

  const articles = [];
  for (const articleDirName of articleDirectories) {
    articles.push(await buildArticleExport(articleDirName));
  }

  const publishedCount = articles.filter((article) => article.status === 'published').length;

  const payload = {
    generatedAt: new Date().toISOString(),
    locale: LOCALE,
    articleCount: articles.length,
    publishedCount,
    articles,
  };

  await mkdir(path.dirname(options.outputFile), { recursive: true });
  await writeFile(options.outputFile, JSON.stringify(payload, null, options.pretty ? 2 : 0), 'utf8');

  process.stdout.write(
    `Exported ${articles.length} articles (${publishedCount} published) to ${path.relative(projectRoot, options.outputFile)}.\n`,
  );
}

await main();
