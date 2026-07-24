import type { ComponentType } from "react";
import type { BlogArticleId, BlogLocale } from "@/lib/seo/blog";
import AtsResumeBasicsPtContent from "./ats-resume-basics/pt";
import AtsResumeBasicsEnContent from "./ats-resume-basics/en";
import AtsResumeBasicsEsContent from "./ats-resume-basics/es";
import SimpleProfessionalResumePtContent from "./simple-professional-resume/pt";
import SimpleProfessionalResumeEnContent from "./simple-professional-resume/en";
import SimpleProfessionalResumeEsContent from "./simple-professional-resume/es";
import AiResumeWritingPtContent from "./ai-resume-writing/pt";
import AiResumeWritingEnContent from "./ai-resume-writing/en";
import AiResumeWritingEsContent from "./ai-resume-writing/es";
import GupyResumeScreeningPtContent from "./gupy-resume-screening/pt";
import JuniorDeveloperResumePtContent from "./junior-developer-resume/pt";
import InternshipResumePtContent from "./internship-resume/pt";
import CareerChangeResumePtContent from "./career-change-resume/pt";
import EnglishResumePtContent from "./english-resume/pt";
import FirstJobResumePtContent from "./first-job-resume/pt";

export type BlogContentKey = `${BlogArticleId}:${BlogLocale}`;

export const blogContentByArticleAndLocale = {
  "ats-resume-basics:pt-BR": AtsResumeBasicsPtContent,
  "ats-resume-basics:en-US": AtsResumeBasicsEnContent,
  "ats-resume-basics:es-ES": AtsResumeBasicsEsContent,
  "simple-professional-resume:pt-BR": SimpleProfessionalResumePtContent,
  "simple-professional-resume:en-US": SimpleProfessionalResumeEnContent,
  "simple-professional-resume:es-ES": SimpleProfessionalResumeEsContent,
  "ai-resume-writing:pt-BR": AiResumeWritingPtContent,
  "ai-resume-writing:en-US": AiResumeWritingEnContent,
  "ai-resume-writing:es-ES": AiResumeWritingEsContent,
  "gupy-resume-screening:pt-BR": GupyResumeScreeningPtContent,
  "junior-developer-resume:pt-BR": JuniorDeveloperResumePtContent,
  "internship-resume:pt-BR": InternshipResumePtContent,
  "career-change-resume:pt-BR": CareerChangeResumePtContent,
  "english-resume:pt-BR": EnglishResumePtContent,
  "first-job-resume:pt-BR": FirstJobResumePtContent,
} satisfies Partial<Record<BlogContentKey, ComponentType>>;

export const blogContentKeys = Object.keys(blogContentByArticleAndLocale) as BlogContentKey[];

export function getBlogContentByArticleId(articleId: BlogArticleId, locale: BlogLocale): ComponentType | undefined {
  const contentMap: Readonly<Record<string, ComponentType | undefined>> = blogContentByArticleAndLocale;
  return contentMap[`${articleId}:${locale}`];
}
