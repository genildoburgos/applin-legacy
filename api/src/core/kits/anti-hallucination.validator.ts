import { Injectable } from '@nestjs/common';
import type { ValidationResult } from './interfaces/agent-output.interfaces';
import type { MaterialType } from './catalog/plan.catalog';

@Injectable()
export class AntiHallucinationValidator {
  validate(output: unknown, candidateData: Record<string, unknown>, _materialType: MaterialType, context: Record<string, unknown> = {}): ValidationResult {
    const source = this.collectSourceValues({ ...candidateData, ...context });
    const outputText = JSON.stringify(output).replace(/\s+/g, ' ');
    const violations: string[] = [];
    for (const value of this.extractLikelyNamedValues(outputText)) {
      if (!this.isTraceable(value, source) && !this.isGeneric(value)) {
        violations.push(`Untraceable entity: ${value}`);
      }
    }
    return { valid: violations.length === 0, violations: [...new Set(violations)] };
  }
  private collectSourceValues(data: Record<string, unknown>): { namedEntities: string[]; all: Set<string>; tokens: Set<string> } {
    const values: string[] = [];
    const add = (value: unknown): void => {
      if (typeof value === 'string' && value.trim().length > 1) values.push(value.trim());
      else if (Array.isArray(value)) value.forEach(add);
      else if (typeof value === 'object' && value !== null) Object.values(value).forEach(add);
    };
    add(data);
    const all = new Set(values.map((value) => this.normalize(value)));
    const tokens = new Set(values.flatMap((value) => this.tokens(value)));
    return { namedEntities: values, all, tokens };
  }

  /**
   * Natural-language output starts many sentences with a capital letter.
   * A single capitalized word is therefore not enough evidence of a new entity.
   */
  private extractLikelyNamedValues(text: string): string[] {
    return [...text.matchAll(/\b[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,}(?:\s+[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,})+/g)]
      .map((match) => match[0]);
  }

  private isTraceable(value: string, source: { all: Set<string>; tokens: Set<string> }): boolean {
    const normalized = this.normalize(value);
    if (source.all.has(normalized)) return true;
    return this.tokens(value).every((token) => source.tokens.has(token));
  }

  private normalize(value: string): string {
    return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  }

  private tokens(value: string): string[] {
    return this.normalize(value).split(' ').filter((token) => token.length > 1);
  }

  private isGeneric(value: string): boolean {
    return /^(Output|Recomendo|Considere|Experiência|Currículo|Candidato|Empresa|Projeto|Entrevista|Sugestão|Olá|Sou|Minha|Meu|Seu Nome|Com|Prezados|Agradeço|The|While|Some|Ensure|Clearly|Showcase|Experience|Knowledge|Familiar|Proven|Strong|Demonstrated|Skilled|Recognized|Proficient)\b/i.test(value)
      || /\b(Desenvolvedor|Developer|Engineer|Engenheiro|Backend|Frontend|Full Stack|Analista|Software|Unit Testing|Agile Methodologies|Cloud Computing|Data Structures|Problem Solving|Security Best Practices|Code Refactoring|Legacy System Modernization)\b/i.test(value);
  }
}
