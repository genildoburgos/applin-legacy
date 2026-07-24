import type { ComponentType } from "react";
import type { BlogPostSlug } from "@/lib/seo/blog";
import CurriculoAtsOQueEContent from "./curriculo-ats-o-que-e";
import ComoFazerCurriculoSimplesEProfissionalContent from "./como-fazer-curriculo-simples-e-profissional";
import ComoPassarNaGupyDicasCurriculoContent from "./como-passar-na-gupy-dicas-curriculo";
import ComoUsarIaParaFazerCurriculoContent from "./como-usar-ia-para-fazer-curriculo";
import CurriculoParaProgramadorJuniorContent from "./curriculo-para-programador-junior";
import CurriculoParaEstagioComoFazerContent from "./curriculo-para-estagio-como-fazer";
import CurriculoParaTransicaoDeCarreiraContent from "./curriculo-para-transicao-de-carreira";
import ComoFazerCurriculoEmInglesContent from "./como-fazer-curriculo-em-ingles";
import CurriculoPrimeiroEmpregoSemExperienciaContent from "./curriculo-primeiro-emprego-sem-experiencia";

export const blogContentBySlug = {
  "curriculo-ats-o-que-e": CurriculoAtsOQueEContent,
  "como-fazer-curriculo-simples-e-profissional": ComoFazerCurriculoSimplesEProfissionalContent,
  "como-passar-na-gupy-dicas-curriculo": ComoPassarNaGupyDicasCurriculoContent,
  "como-usar-ia-para-fazer-curriculo": ComoUsarIaParaFazerCurriculoContent,
  "curriculo-para-programador-junior": CurriculoParaProgramadorJuniorContent,
  "curriculo-para-estagio-como-fazer": CurriculoParaEstagioComoFazerContent,
  "curriculo-para-transicao-de-carreira": CurriculoParaTransicaoDeCarreiraContent,
  "como-fazer-curriculo-em-ingles": ComoFazerCurriculoEmInglesContent,
  "curriculo-primeiro-emprego-sem-experiencia": CurriculoPrimeiroEmpregoSemExperienciaContent,
} satisfies Record<BlogPostSlug, ComponentType>;

export type BlogContentSlug = keyof typeof blogContentBySlug;

export const blogContentSlugs = Object.keys(blogContentBySlug) as BlogContentSlug[];

export function getBlogContentBySlug(slug: BlogPostSlug): ComponentType {
  return blogContentBySlug[slug];
}
