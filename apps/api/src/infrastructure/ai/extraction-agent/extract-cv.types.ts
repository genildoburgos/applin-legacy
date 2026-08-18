/**
 * Contrato canônico do currículo ATS (Gemini extract / optimize / PDF).
 * Suporta todos os templates de PDF disponíveis no renderer.
 */

export type AtsResumeLang = "pt" | "en" | "es";

export type AtsTemplateKey =
  | "harvard"
  | "linkedin"
  | "professional"
  | "minimalist"
  | "modern";

export interface AtsProjectLink {
  label: string;
  url: string;
}

/** Link extra do cabeçalho (portfolio, Lattes, Behance, ORCiD, etc.). */
export interface AtsExtraLink {
  url: string;
  /** Nome da plataforma ou texto livre exibido no currículo. Ex: "Lattes", "Portfolio". */
  label: string;
}

export interface AtsProjectItem {
  title: string;
  stack: string[];
  bullets: string[];
  links: AtsProjectLink[];
}

export interface AtsExperienceItem {
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  bullets: string[];
}

export interface AtsEducationItem {
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface AtsCertificationItem {
  name: string;
  issuer: string;
  date: string;
}

export interface AtsSkillGroup {
  group: string;
  items: string[];
}

export interface AtsLanguageItem {
  name: string;
  level: string;
  note: string;
}

/** JSON plano no nível raiz (sem wrapper `resume_data`). */
export interface AtsResumeData {
  template_key: AtsTemplateKey;
  lang: AtsResumeLang;
  name: string;
  title: string;
  email: string;
  phone_e164: string;
  phone_display: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  /**
   * Links adicionais do cabeçalho: portfolio, Lattes, Behance, ORCiD, ResearchGate, etc.
   * Use este campo para QUALQUER link que não seja LinkedIn nem GitHub.
   */
  extra_links: AtsExtraLink[];
  /** @deprecated Migrado para extra_links[]. Mantido para compatibilidade. */
  website_url?: string;
  summary: string;
  skills: AtsSkillGroup[];
  experience: AtsExperienceItem[];
  education: AtsEducationItem[];
  certifications: AtsCertificationItem[];
  projects: AtsProjectItem[];
  languages: AtsLanguageItem[];
  atsScore?: number;
  improvementTips?: string[];
}

export interface ExtractCvInput {
  candidateId: string;
  sourcePdfKey: string;
  /** Plain text extracted from the PDF (local extraction). */
  documentText: string;
  languageHint?: string;
}

export interface ExtractCvOutput {
  /** Objeto ATS normalizado (schema Harvard / Gemini). */
  resumeData: AtsResumeData;
  /** Dados literais enriquecidos e insights gerados na mesma extração. */
  extractedData: ExtractedCvData;
  warnings: string[];
  model: string;
}

export interface PersonalInfo {
  name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  linkedIn: string | null;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  achievements: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface CertificationEntry {
  name: string;
  issuer: string | null;
  date: string | null;
}
export interface LanguageEntry {
  language: string;
  level: string | null;
}
export type AlertType = "MISSING_DATA" | "OUTDATED_INFO" | "IMPROVEMENT_TIP";
export interface ExtractionAlert {
  type: AlertType;
  message: string;
}
export interface ExtractionInsights {
  profileSummary: string;
  alerts: ExtractionAlert[];
  personalizedMessage: string;
}

export interface ExtractedCvData {
  personalInfo: PersonalInfo;
  summary: string | null;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  extractionConfidence: number;
  insights: ExtractionInsights;
}
