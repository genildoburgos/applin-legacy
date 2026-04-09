/**
 * Normaliza dados ATS vindos da IA ou do DynamoDB para consumo estável no PDF e na API.
 * Preenche fallbacks quando campos opcionais vêm ausentes.
 */

function readString(source: Record<string, unknown>, key: string): string {
  const v = source[key];
  return typeof v === 'string' ? v : '';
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
  return {
    ...entry,
    title,
    bullets,
  };
}

function normalizeExperience(entry: Record<string, unknown>): Record<string, unknown> {
  const role =
    readString(entry, 'role') ||
    readString(entry, 'title') ||
    readString(entry, 'name');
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
    ...entry,
    role,
    bullets,
  };
}

function normalizeEducation(entry: Record<string, unknown>): Record<string, unknown> {
  const title =
    readString(entry, 'title') || readString(entry, 'degree');
  const subtitle =
    readString(entry, 'subtitle') || readString(entry, 'institution');
  return {
    ...entry,
    title,
    subtitle,
  };
}

/**
 * Garante objeto plano no nível raiz e defaults para arrays.
 */
export function normalizeAtsResumeData(
  data: Record<string, unknown>,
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

  return {
    ...data,
    name,
    title,
    skills,
    projects,
    experience,
    education,
    languages: languagesRaw,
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
  const arrays = ['skills', 'projects', 'experience', 'education', 'languages'] as const;
  for (const key of arrays) {
    if (!Array.isArray(data[key])) {
      missing.push(`${key}[]`);
    }
  }
  return missing;
}
