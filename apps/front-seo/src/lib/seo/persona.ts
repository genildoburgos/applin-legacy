export type CanvasPersonaKey =
  | "estagio" | "primeiro-emprego" | "programador" | "transicao" | "design" | "motorista" | "ingles" | "gupy"
  | "vendas" | "rh" | "marketing" | "engenharia" | "saude" | "administrativo" | "juridico" | "educacao"
  | "logistica" | "concurso" | "financeiro" | "ti" | "gastronomia" | "autonomo" | "linkedin";
const validPersonas = new Set<string>(["estagio", "primeiro-emprego", "programador", "transicao", "design", "motorista", "ingles", "gupy", "vendas", "rh", "marketing", "engenharia", "saude", "administrativo", "juridico", "educacao", "logistica", "concurso", "financeiro", "ti", "gastronomia", "autonomo", "linkedin"]);
export function isValidPersona(value: string): value is CanvasPersonaKey { return validPersonas.has(value); }
