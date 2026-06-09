/**
 * Normaliza dados ATS vindos da IA ou do DynamoDB para consumo estável no PDF e na API.
 * Faz upgrade do schema legado (date única, title/subtitle, stack string) para o contrato atual.
 */

import type { AtsResumeLang } from '../../infrastructure/ai/extraction-agent/extract-cv.types';
import { resolveResumeTemplateId } from './resume-template';

function readString(source: Record<string, unknown>, key: string): string {
  const v = source[key];
  return typeof v === 'string' ? v : '';
}

function normalizeTemplateKey(rawTemplateKey: string): string {
  return resolveResumeTemplateId(rawTemplateKey, 'harvard');
}

export function splitDateRange(date: string): { start: string; end: string } {
  const trimmed = date.trim();
  if (!trimmed) {
    return { start: '', end: '' };
  }
  const separators = [' — ', ' - ', ' – ', '–', '—'];
  for (const sep of separators) {
    const idx = trimmed.indexOf(sep);
    if (idx !== -1) {
      return {
        start: trimmed.slice(0, idx).trim(),
        end: trimmed.slice(idx + sep.length).trim(),
      };
    }
  }
  return { start: trimmed, end: '' };
}

function coalesceStack(entry: Record<string, unknown>): string[] {
  const raw = entry['stack'];
  if (Array.isArray(raw)) {
    return raw
      .filter((x): x is string => typeof x === 'string')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }
  const tech = entry['technologies'];
  if (Array.isArray(tech)) {
    return tech
      .filter((x): x is string => typeof x === 'string')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }
  return [];
}

/**
 * Derive um rótulo de exibição limpo para uma URL extra.
 * Detecta plataformas conhecidas; caso contrário, retorna o domínio.
 */
function resolveExtraLinkLabel(url: string): string {
  const clean = url.replace(/^https?:\/\/(www\.)?/i, '');
  if (/lattes\.cnpq\.br/i.test(clean)) return 'Lattes';
  if (/behance\.net/i.test(clean)) return 'Behance';
  if (/dribbble\.com/i.test(clean)) return 'Dribbble';
  if (/stackoverflow\.com/i.test(clean)) return 'Stack Overflow';
  if (/orcid\.org/i.test(clean)) return 'ORCiD';
  if (/researchgate\.net/i.test(clean)) return 'ResearchGate';
  if (/figma\.com/i.test(clean)) return 'Figma';
  if (/notion\.so/i.test(clean)) return 'Notion';
  if (/medium\.com/i.test(clean)) return 'Medium';
  if (/dev\.to/i.test(clean)) return 'Dev.to';
  if (/tableau\.com/i.test(clean)) return 'Tableau';
  // Genérico: usa apenas o domínio sem path
  return clean.split('/')[0];
}

/**
 * Normaliza o array `extra_links` e faz a migração automática do legado `website_url`.
 */
function normalizeExtraLinks(
  data: Record<string, unknown>,
): Array<{ url: string; label: string }> {
  const rawLinks = data['extra_links'];

  if (Array.isArray(rawLinks) && rawLinks.length > 0) {
    return rawLinks
      .filter((item) => typeof item === 'object' && item !== null && !Array.isArray(item))
      .map((item) => {
        const entry = item as Record<string, unknown>;
        const url = typeof entry['url'] === 'string' ? entry['url'].trim() : '';
        const rawLabel = typeof entry['label'] === 'string' ? entry['label'].trim() : '';
        const label = rawLabel || resolveExtraLinkLabel(url);
        return { url, label };
      })
      .filter((item) => item.url.length > 0);
  }

  // Migração automática de dados legados: website_url → extra_links[0]
  const legacyUrl =
    typeof data['website_url'] === 'string' ? data['website_url'].trim() : '';
  if (legacyUrl) {
    const legacyLabel =
      typeof data['website_label'] === 'string' && data['website_label'].trim()
        ? (data['website_label'] as string).trim()
        : resolveExtraLinkLabel(legacyUrl);
    return [{ url: legacyUrl, label: legacyLabel }];
  }

  return [];
}

function normalizeProject(entry: Record<string, unknown>): Record<string, unknown> {
  const title =
    readString(entry, 'title') ||
    readString(entry, 'name') ||
    readString(entry, 'role');
  let bullets: unknown = entry['bullets'];
  if (!Array.isArray(bullets) || bullets.length === 0) {
    const desc = entry['description'];
    if (typeof desc === 'string' && desc.trim().length > 0) {
      bullets = [desc.trim()];
    } else {
      bullets = [];
    }
  }
  const stack = coalesceStack(entry);
  const links = Array.isArray(entry['links']) ? entry['links'] : [];
  return {
    title,
    stack,
    bullets,
    links,
  };
}

function normalizeExperience(entry: Record<string, unknown>): Record<string, unknown> {
  const role =
    readString(entry, 'role') ||
    readString(entry, 'title') ||
    readString(entry, 'name');
  const company = readString(entry, 'company');
  const location = readString(entry, 'location');
  let start_date =
    readString(entry, 'start_date') || readString(entry, 'startDate');
  let end_date = readString(entry, 'end_date') || readString(entry, 'endDate');
  const legacyDate = readString(entry, 'date');
  if (!start_date && !end_date && legacyDate) {
    const split = splitDateRange(legacyDate);
    start_date = split.start;
    end_date = split.end;
  }
  let bullets: unknown = entry['bullets'];
  if (!Array.isArray(bullets) || bullets.length === 0) {
    const desc = entry['description'];
    if (Array.isArray(desc)) {
      bullets = desc
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter((item) => item.length > 0);
    } else if (typeof desc === 'string' && desc.trim().length > 0) {
      bullets = [desc.trim()];
    } else {
      bullets = [];
    }
  }
  return {
    role,
    company,
    location,
    start_date,
    end_date,
    bullets,
  };
}

function normalizeEducation(entry: Record<string, unknown>): Record<string, unknown> {
  const degree = readString(entry, 'degree') || readString(entry, 'title');
  const institution =
    readString(entry, 'institution') || readString(entry, 'subtitle');
  const location = readString(entry, 'location');
  let start_date =
    readString(entry, 'start_date') || readString(entry, 'startDate');
  let end_date = readString(entry, 'end_date') || readString(entry, 'endDate');
  const legacyDate = readString(entry, 'date');
  if (!start_date && !end_date && legacyDate) {
    const split = splitDateRange(legacyDate);
    start_date = split.start;
    end_date = split.end;
  }
  const description = readString(entry, 'description');
  return {
    degree,
    institution,
    location,
    start_date,
    end_date,
    description,
  };
}

function normalizeCertification(entry: unknown): Record<string, unknown> {
  if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
    return { name: '', issuer: '', date: '' };
  }
  const e = entry as Record<string, unknown>;
  return {
    name: readString(e, 'name'),
    issuer: readString(e, 'issuer'),
    date: readString(e, 'date'),
  };
}

function mapLanguageHint(hint: string | undefined): AtsResumeLang | undefined {
  if (!hint || !hint.trim()) {
    return undefined;
  }
  const h = hint.toLowerCase();
  if (h.includes('en') || h.includes('english') || h.includes('inglês')) {
    return 'en';
  }
  if (h.includes('es') || h.includes('spanish') || h.includes('español')) {
    return 'es';
  }
  if (h.includes('pt') || h.includes('portugu')) {
    return 'pt';
  }
  return undefined;
}

/**
 * Garante `lang` alinhado ao persistido na entidade resume e metadados mínimos.
 */
export function finalizeResumeDataForPersistence(
  data: Record<string, unknown>,
  targetLanguage: AtsResumeLang,
): Record<string, unknown> {
  const langRaw = readString(data, 'lang');
  const lang =
    langRaw === 'pt' || langRaw === 'en' || langRaw === 'es'
      ? langRaw
      : targetLanguage;
  const rawTemplateKey = readString(data, 'template_key') || 'harvard';
  const template_key = normalizeTemplateKey(rawTemplateKey);
  return {
    ...data,
    lang,
    template_key,
  };
}

/**
 * Garante objeto plano no nível raiz, defaults para arrays e itens no schema canônico.
 */
export function normalizeAtsResumeData(
  data: Record<string, unknown>,
  options?: { languageHint?: string; preferredLang?: AtsResumeLang },
): Record<string, unknown> {
  const name = readString(data, 'name');
  const title =
    readString(data, 'title') ||
    readString(data, 'role') ||
    name;

  const skills = Array.isArray(data['skills']) ? data['skills'] : [];
  const projectsRaw = Array.isArray(data['projects']) ? data['projects'] : [];
  const experienceRaw = Array.isArray(data['experience'])
    ? data['experience']
    : [];
  const educationRaw = Array.isArray(data['education']) ? data['education'] : [];
  const languagesRaw = Array.isArray(data['languages']) ? data['languages'] : [];
  const certificationsRaw = Array.isArray(data['certifications'])
    ? data['certifications']
    : [];

  const projects = projectsRaw.map((p) =>
    typeof p === 'object' && p !== null && !Array.isArray(p)
      ? normalizeProject(p as Record<string, unknown>)
      : p,
  );

  const experience = experienceRaw.map((e) =>
    typeof e === 'object' && e !== null && !Array.isArray(e)
      ? normalizeExperience(e as Record<string, unknown>)
      : e,
  );

  const education = educationRaw.map((e) =>
    typeof e === 'object' && e !== null && !Array.isArray(e)
      ? normalizeEducation(e as Record<string, unknown>)
      : e,
  );

  const certifications = certificationsRaw.map((c) => normalizeCertification(c));

  const langRaw = readString(data, 'lang');
  let lang: AtsResumeLang;
  if (langRaw === 'pt' || langRaw === 'en' || langRaw === 'es') {
    lang = langRaw;
  } else if (
    options?.preferredLang === 'pt' ||
    options?.preferredLang === 'en' ||
    options?.preferredLang === 'es'
  ) {
    lang = options.preferredLang;
  } else {
    const hintLang = mapLanguageHint(options?.languageHint);
    lang = hintLang ?? 'pt';
  }

  const rawTemplateKey2 = readString(data, 'template_key') || 'harvard';
  const template_key = normalizeTemplateKey(rawTemplateKey2);

  return {
    ...data,
    name,
    title,
    template_key,
    lang,
    skills,
    projects,
    experience,
    education,
    certifications,
    languages: languagesRaw,
    extra_links: normalizeExtraLinks(data),
  };
}

export function collectMissingAtsFieldHints(
  data: Record<string, unknown>,
): string[] {
  const missing: string[] = [];
  if (!readString(data, 'name')) {
    missing.push('name');
  }
  if (!readString(data, 'title') && !readString(data, 'role')) {
    missing.push('title|role');
  }
  const arrays = [
    'skills',
    'projects',
    'experience',
    'education',
    'languages',
    'certifications',
  ] as const;
  for (const key of arrays) {
    if (!Array.isArray(data[key])) {
      missing.push(`${key}[]`);
    }
  }
  return missing;
}
