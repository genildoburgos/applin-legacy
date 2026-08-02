import { createEmptyResumeData } from '@/lib/resumeDefaults';
import type {
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  ProjectEntry,
  ResumeFormData,
  SkillGroup,
  ExtraLink,
} from '@/types/resume';

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function mapSkillGroup(value: unknown): SkillGroup {
  if (typeof value === 'string') {
    return {
      group: 'Skills',
      items: [value],
    };
  }
  const raw = asRecord(value);
  let items: string[] = [];
  if (Array.isArray(raw.items)) {
    items = raw.items.filter((item): item is string => typeof item === 'string');
  } else if (typeof raw.items === 'string') {
    items = raw.items.split(',').map((i) => i.trim()).filter(Boolean);
  }
  return {
    group: asText(raw.group) || 'Skills',
    items,
  };
}

function mapExperience(value: unknown): ExperienceEntry {
  const raw = asRecord(value);
  return {
    role: asText(raw.role),
    company: asText(raw.company),
    location: asText(raw.location),
    start_date: asText(raw.start_date),
    end_date: asText(raw.end_date),
    bullets: asStringArray(raw.bullets),
  };
}

function mapEducation(value: unknown): EducationEntry {
  const raw = asRecord(value);
  return {
    degree: asText(raw.degree),
    institution: asText(raw.institution),
    location: asText(raw.location),
    start_date: asText(raw.start_date),
    end_date: asText(raw.end_date),
    description: asText(raw.description),
  };
}

function mapCertification(value: unknown): CertificationEntry {
  const raw = asRecord(value);
  return {
    name: asText(raw.name),
    issuer: asText(raw.issuer),
    date: asText(raw.date),
  };
}

function mapProject(value: unknown): ProjectEntry {
  const raw = asRecord(value);
  const links = Array.isArray(raw.links)
    ? raw.links
        .map((item) => {
          const link = asRecord(item);
          return {
            label: asText(link.label),
            url: asText(link.url),
          };
        })
        .filter((item) => item.label.length > 0 || item.url.length > 0)
    : [];

  return {
    title: asText(raw.title),
    stack: asStringArray(raw.stack),
    bullets: asStringArray(raw.bullets),
    links,
  };
}

function mapLanguage(value: unknown): LanguageEntry {
  const raw = asRecord(value);
  return {
    name: asText(raw.name),
    level: asText(raw.level),
    note: asText(raw.note),
  };
}

function mapExtraLink(value: unknown): ExtraLink {
  const raw = asRecord(value);
  return {
    label: asText(raw.label),
    url: asText(raw.url),
  };
}

export function normalizeCandidateProfileMasterData(
  masterData: Record<string, unknown> | undefined,
): ResumeFormData {
  const fallback = createEmptyResumeData();
  const raw = asRecord(masterData);

  return {
    ...fallback,
    template_key: asText(raw.template_key) || fallback.template_key,
    lang: asText(raw.lang) || fallback.lang,
    name: asText(raw.name),
    title: asText(raw.title),
    email: asText(raw.email),
    phone_e164: asText(raw.phone_e164),
    phone_display: asText(raw.phone_display),
    location: asText(raw.location),
    linkedin_url: asText(raw.linkedin_url),
    linkedin_label: asText(raw.linkedin_label),
    github_url: asText(raw.github_url),
    github_label: asText(raw.github_label),
    extra_links: Array.isArray(raw.extra_links) 
      ? raw.extra_links.map(mapExtraLink)
      : asText(raw.website_url)
        ? [{ url: asText(raw.website_url), label: asText(raw.website_label) }]
        : [],
    summary: asText(raw.summary),
    skills: Array.isArray(raw.skills) ? raw.skills.map(mapSkillGroup) : [],
    experience: Array.isArray(raw.experience)
      ? raw.experience.map(mapExperience)
      : [],
    education: Array.isArray(raw.education)
      ? raw.education.map(mapEducation)
      : [],
    certifications: Array.isArray(raw.certifications)
      ? raw.certifications.map(mapCertification)
      : [],
    projects: Array.isArray(raw.projects) ? raw.projects.map(mapProject) : [],
    languages: Array.isArray(raw.languages) ? raw.languages.map(mapLanguage) : [],
  };
}

export function isCandidateProfileIncomplete(masterData: Record<string, unknown> | undefined): boolean {
  const normalized = normalizeCandidateProfileMasterData(masterData);

  const hasIdentity =
    normalized.name.trim().length > 0 ||
    normalized.title.trim().length > 0 ||
    normalized.summary.trim().length > 0;

  const hasCareerSignals =
    normalized.experience.length > 0 ||
    normalized.education.length > 0 ||
    normalized.projects.length > 0 ||
    normalized.skills.some((group) => group.items.length > 0);

  return !(hasIdentity && hasCareerSignals);
}
