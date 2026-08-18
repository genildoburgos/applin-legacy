export interface SkillGroup {
  group: string;
  items: string[];
}

export interface ExperienceEntry {
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  date: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectEntry {
  title: string;
  stack: string[];
  bullets: string[];
  links: ProjectLink[];
}

export interface LanguageEntry {
  name: string;
  level: string;
  note: string;
}

export interface ExtraLink {
  url: string;
  label: string;
}

export interface ResumeFormData {
  template_key: string;
  lang: string;
  name: string;
  title: string;
  email: string;
  phone_e164: string;
  phone_display: string;
  location: string;
  linkedin_url: string;
  /** Rótulo customizado exibido no currículo para o link LinkedIn (opcional). */
  linkedin_label?: string;
  github_url: string;
  /** Rótulo customizado exibido no currículo para o link GitHub (opcional). */
  github_label?: string;
  /**
   * Links adicionais do cabeçalho (portfolio, Lattes, Behance, ORCiD, etc.).
   * Substitui o campo legado website_url.
   */
  extra_links: ExtraLink[];
  /** @deprecated Migrado para extra_links. Mantido temporariamente para compatibilidade. */
  website_url?: string;
  /** @deprecated Migrado para extra_links. */
  website_label?: string;
  summary: string;
  skills: SkillGroup[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  projects: ProjectEntry[];
  languages: LanguageEntry[];
}
