/** Idioma alvo do currículo (conteúdo + labels do PDF). */
export type ResumeTargetLanguage = 'pt' | 'en' | 'es';

/** Templates de PDF atualmente suportados pelo renderer. */
export type ResumeTemplateId =
  | 'harvard'
  | 'linkedin'
  | 'professional'
  | 'minimalist'
  | 'modern';

export const SUPPORTED_RESUME_TEMPLATE_IDS = [
  'harvard',
  'linkedin',
  'professional',
  'minimalist',
  'modern',
] as const;

export interface PdfSectionLabels {
  summary: string;
  experience: string;
  education: string;
  skills: string;
  projects: string;
  languages: string;
  certifications: string;
}

export const PDF_SECTION_LABELS: Record<ResumeTargetLanguage, PdfSectionLabels> =
{
  en: {
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Projects',
    languages: 'Languages',
    certifications: 'Certifications',
  },
  pt: {
    summary: 'Resumo',
    experience: 'Experiência',
    education: 'Formação Acadêmica',
    skills: 'Habilidades',
    projects: 'Projetos',
    languages: 'Idiomas',
    certifications: 'Certificações',
  },
  es: {
    summary: 'Resumen',
    experience: 'Experiencia',
    education: 'Educación',
    skills: 'Habilidades',
    projects: 'Proyectos',
    languages: 'Idiomas',
    certifications: 'Certificaciones',
  },
};

export function pdfLabelsForLanguage(
  code: string | undefined,
): PdfSectionLabels {
  const c =
    code === 'en' || code === 'es' || code === 'pt' ? code : 'pt';
  return PDF_SECTION_LABELS[c];
}

export interface ResumeSkillGroup {
  group: string;
  items: string[];
}

export interface ResumeProjectLink {
  label: string;
  url: string;
}

/** Link extra do cabeçalho do currículo (portfolio, Lattes, Behance, etc.). */
export interface ResumeExtraLink {
  url: string;
  /** Texto exibido no currículo (ex: "Lattes", "Portfolio", "Behance"). */
  label: string;
}

export interface ResumeProject {
  title: string;
  /** Tecnologias (itens do JSON `stack` ou legado `technologies`). */
  stack: string[];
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
  /** Grau / curso (`degree` ou legado `title`). */
  title: string;
  /** Nome da instituição. */
  institution: string;
  /** Linha secundária legada quando não há `institution` explícito. */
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

export interface ResumeCertification {
  name: string;
  issuer: string;
  date: string;
}

export interface ResumeData {
  name: string;
  title: string;
  email: string;
  phone_e164: string;
  phone_display: string;
  location: string;
  linkedin_url: string;
  /** Rótulo customizado para exibição do link LinkedIn no PDF (opcional). */
  linkedin_label?: string;
  github_url: string;
  /** Rótulo customizado para exibição do link GitHub no PDF (opcional). */
  github_label?: string;
  /**
   * Links adicionais do cabeçalho (portfolio, Lattes, Behance, ORCiD, etc.).
   * Substitui o campo legado `website_url`.
   */
  extra_links: ResumeExtraLink[];
  /** @deprecated Migrado para extra_links[]. Mantido para compatibilidade com dados legados. */
  website_url?: string;
  /** @deprecated use extra_links[].label */
  website_label?: string;
  summary: string;
  skills: ResumeSkillGroup[];
  projects: ResumeProject[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  languages: ResumeLanguage[];
  certifications: ResumeCertification[];
  /** Metadado ATS (ex.: `harvard`, `linkedin`). */
  template_key: string;
  /** Idioma do conteúdo (pt | en | es). */
  lang: ResumeTargetLanguage;
  /** Atributo `<html lang="">` para o PDF. */
  htmlLang: string;
  /** Títulos de seção do template PDF. */
  pdfLabels: PdfSectionLabels;
}

export interface GeneratedResumePdfRenderResult {
  resumeId: string;
  status: 'ready';
  wasReused: boolean;
  templateId: ResumeTemplateId;
  version: string;
}
