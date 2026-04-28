import {
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  ProjectEntry,
  ResumeFormData,
  SkillGroup,
} from '@/types/resume';

export const emptySkillGroup = (): SkillGroup => ({
  group: '',
  items: [],
});

export const emptyExperience = (): ExperienceEntry => ({
  role: '',
  company: '',
  location: '',
  start_date: '',
  end_date: '',
  bullets: [],
});

export const emptyEducation = (): EducationEntry => ({
  degree: '',
  institution: '',
  location: '',
  start_date: '',
  end_date: '',
  description: '',
});

export const emptyCertification = (): CertificationEntry => ({
  name: '',
  issuer: '',
  date: '',
});

export const emptyProject = (): ProjectEntry => ({
  title: '',
  stack: [],
  bullets: [],
  links: [],
});

export const emptyLanguage = (): LanguageEntry => ({
  name: '',
  level: '',
  note: '',
});

export const createEmptyResumeData = (template_key: string = 'harvard'): ResumeFormData => ({
  template_key,
  lang: 'pt',
  name: '',
  title: '',
  email: '',
  phone_e164: '',
  phone_display: '',
  location: '',
  linkedin_url: '',
  github_url: '',
  website_url: '',
  summary: '',
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  projects: [],
  languages: [],
});
