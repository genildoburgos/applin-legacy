import { Injectable } from '@nestjs/common';
import type { ValidationResult } from './interfaces/agent-output.interfaces';
import type { MaterialType } from './catalog/plan.catalog';

@Injectable()
export class AntiHallucinationValidator {
  validate(output: unknown, candidateData: Record<string, unknown>, _materialType: MaterialType): ValidationResult {
    const source = this.collectSourceValues(candidateData);
    const outputText = JSON.stringify(output).replace(/\s+/g, ' ');
    const violations: string[] = [];
    for (const value of this.extractLikelyNamedValues(outputText)) if (!source.all.has(value.toLowerCase()) && !this.isGeneric(value)) violations.push(`Untraceable entity: ${value}`);
    return { valid: violations.length === 0, violations: [...new Set(violations)] };
  }
  private collectSourceValues(data: Record<string, unknown>): { namedEntities: string[]; all: Set<string> } { const values: string[] = []; const add = (value: unknown): void => { if (typeof value === 'string' && value.trim().length > 1) values.push(value.trim()); else if (Array.isArray(value)) value.forEach(add); else if (typeof value === 'object' && value !== null) Object.values(value).forEach(add); }; add(data); return { namedEntities: values, all: new Set(values.map((value) => value.toLowerCase())) }; }
  private extractLikelyNamedValues(text: string): string[] { return [...text.matchAll(/\b[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,}(?:\s+[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,})?/g)].map((match) => match[0]); }
  private isGeneric(value: string): boolean { return /^(Output|Recomendo|Considere|Experiência|Currículo|Candidato|Empresa|Projeto|Entrevista|Sugestão)\b/i.test(value); }
}
