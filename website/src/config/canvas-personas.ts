export type CanvasPersonaKey =
  | 'estagio'
  | 'primeiro-emprego'
  | 'programador'
  | 'transicao'
  | 'design'
  | 'motorista'
  | 'ingles'
  | 'gupy'
  // Expanded personas
  | 'vendas'
  | 'rh'
  | 'marketing'
  | 'engenharia'
  | 'saude'
  | 'administrativo'
  | 'juridico'
  | 'educacao'
  | 'logistica'
  | 'concurso'
  | 'financeiro'
  | 'ti'
  | 'gastronomia'
  | 'autonomo'
  | 'linkedin';

export const VALID_PERSONAS: ReadonlySet<CanvasPersonaKey> = new Set([
  'estagio',
  'primeiro-emprego',
  'programador',
  'transicao',
  'design',
  'motorista',
  'ingles',
  'gupy',
  // Expanded personas
  'vendas',
  'rh',
  'marketing',
  'engenharia',
  'saude',
  'administrativo',
  'juridico',
  'educacao',
  'logistica',
  'concurso',
  'financeiro',
  'ti',
  'gastronomia',
  'autonomo',
  'linkedin',
]);

export function isValidPersona(value: string): value is CanvasPersonaKey {
  return VALID_PERSONAS.has(value as CanvasPersonaKey);
}
