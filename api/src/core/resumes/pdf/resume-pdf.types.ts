export interface ResumeSkillGroup {
  group: string;
  items: string[];
}

export interface ResumeProjectLink {
  label: string;
  url: string;
}

export interface ResumeProject {
  title: string;
  stack: string;
  bullets: string[];
  links: ResumeProjectLink[];
}

export interface ResumeExperience {
  role: string;
  company: string;
  date: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ResumeEducation {
  title: string;
  /** Nome da instituição (campo `institution` no JSON). */
  institution: string;
  /** Linha secundária: escola em `subtitle` ou texto longo (ênfase) quando não há `institution`. */
  subtitle: string;
  description: string;
  date: string;
  location: string;
  startDate: string;
  endDate: string;
}

export interface ResumeLanguage {
  name: string;
  level: string;
  note: string;
}

export interface ResumeData {
  name: string;
  title: string;
  email: string;
  phone_e164: string;
  phone_display: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  website_url: string;
  summary: string;
  skills: ResumeSkillGroup[];
  projects: ResumeProject[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  languages: ResumeLanguage[];
}

export interface GeneratedResumePdfResult {
  resumeId: string;
  downloadUrl: string;
}
