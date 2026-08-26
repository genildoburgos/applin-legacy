import { Injectable } from '@nestjs/common';
import { GotenbergPdfService } from '../../infrastructure/renderer/services/gotenberg-pdf.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { MaterialType } from './catalog/plan.catalog';
import { KIT_DELIVERY_DOCUMENTS, type KitDeliveryDocumentId } from './catalog/delivery.catalog';
import { KIT_ARTIFACT_CONTENT_TYPES, type KitArtifactRecord } from './interfaces/service.interfaces';

@Injectable()
export class KitDeliveryArtifactService {
  constructor(
    private readonly gotenberg: GotenbergPdfService,
    private readonly s3: S3Service,
  ) {}

  async createPdf(
    kitId: string,
    documentId: KitDeliveryDocumentId,
    materials: ReadonlyMap<MaterialType, unknown>,
    language: 'pt' | 'en' | 'es' = 'pt',
    serviceId?: string,
  ): Promise<KitArtifactRecord> {
    const document = KIT_DELIVERY_DOCUMENTS[documentId];
    if (!document || document.source.kind !== 'SECTIONS') {
      throw new Error(`Document ${documentId} is not a content PDF`);
    }

    const sections = document.source.sections.map(({ materialType, title }) => {
      const value = materials.get(materialType);
      if (value === undefined) {
        throw new Error(`Material ${materialType} is missing for document ${documentId}`);
      }
      return `<section><h2>${this.escape(title)}</h2><pre>${this.escape(this.formatMaterial(materialType, value))}</pre></section>`;
    }).join('');

    const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><style>
      @page { size: A4; margin: 18mm; } body { font-family: Arial, sans-serif; color: #1f2937; }
      h1 { color: #243b53; border-bottom: 2px solid #d99a00; padding-bottom: 10px; }
      h2 { color: #334e68; margin-top: 26px; } pre { white-space: pre-wrap; font: 14px/1.55 Arial, sans-serif; }
      section { break-inside: avoid; margin-bottom: 18px; }
    </style></head><body><h1>${this.escape(document.title)}</h1>${sections}</body></html>`;
    const buffer = await this.gotenberg.generatePdfFromHtml(html, kitId);
    const key = `${serviceId ? `services/${serviceId}` : 'kits'}/${kitId}/${document.filename}`;
    const upload = await this.s3.uploadBufferWithKey(buffer, key, KIT_ARTIFACT_CONTENT_TYPES.PDF);
    return { artifactType: 'PDF', contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF, schemaVersion: 1, s3Key: upload.key, generatedAt: Date.now() };
  }

  private formatMaterial(materialType: MaterialType, value: unknown): string {
    switch (materialType) {
      case MaterialType.COMPATIBILITY_REPORT:
        return this.formatAnalysis(value);
      case MaterialType.WHATSAPP_MESSAGE:
        return this.readString(value, 'whatsappMessage') || this.format(value);
      case MaterialType.EMAIL_TEXT: {
        const subject = this.readString(value, 'emailSubject');
        const body = this.readString(value, 'emailBody');
        return [subject ? `Assunto: ${subject}` : '', body].filter(Boolean).join('\n\n');
      }
      case MaterialType.COVER_LETTER: {
        const subject = this.readString(value, 'subject');
        const body = this.readString(value, 'body');
        return [subject ? `Assunto: ${subject}` : '', body].filter(Boolean).join('\n\n');
      }
      case MaterialType.INTERVIEW_QUESTIONS:
        return this.formatQuestions(value, true);
      case MaterialType.SUGGESTED_ANSWERS:
        return this.formatQuestions(value, false);
      case MaterialType.OBJECTIONS:
        return this.formatObjections(value);
      case MaterialType.PERSONAL_PITCH_30S:
        return this.readString(value, 'pitch30s') || this.format(value);
      case MaterialType.PERSONAL_PITCH_60S:
        return this.readString(value, 'pitch60s') || this.format(value);
      default:
        return this.format(value);
    }
  }

  private formatAnalysis(value: unknown): string {
    const report = this.asObject(value);
    const lines: string[] = [];
    const resultSummary = this.readString(report, 'resultSummary');
    if (resultSummary) lines.push(resultSummary);
    this.appendList(lines, 'Pontos fortes', report.strengths);
    this.appendList(lines, 'Pontos para revisar', report.attentionPoints);
    const improvements = Array.isArray(report.improvements) ? report.improvements : [];
    if (improvements.length > 0) {
      lines.push('Melhorias feitas:');
      improvements.forEach((item, index) => {
        const improvement = this.asObject(item);
        const title = this.readString(improvement, 'title');
        const description = this.readString(improvement, 'description');
        lines.push(`${index + 1}. ${[title, description].filter(Boolean).join(': ')}`);
      });
    }
    this.appendList(lines, 'Próximos passos', report.recommendations);
    return lines.join('\n\n') || 'A análise foi concluída. Confira os pontos apresentados para ajustar seu material à vaga.';
  }

  private formatQuestions(value: unknown, includeQuestions: boolean): string {
    const questions = this.asObject(value).questions;
    if (!Array.isArray(questions)) return this.format(value);
    return questions.map((item, index) => {
      const question = this.readString(this.asObject(item), 'question');
      const answer = this.readString(this.asObject(item), 'suggestedAnswer');
      if (includeQuestions) return `${index + 1}. ${question}`;
      return `${index + 1}. ${answer || question}`;
    }).join('\n\n');
  }

  private formatObjections(value: unknown): string {
    const objections = this.asObject(value).objections;
    if (!Array.isArray(objections)) return this.format(value);
    return objections.map((item, index) => {
      const objection = this.asObject(item);
      const doubt = this.readString(objection, 'objection');
      const response = this.readString(objection, 'counterArgument');
      return `${index + 1}. ${doubt}${response ? `\nComo responder: ${response}` : ''}`;
    }).join('\n\n');
  }

  private appendList(lines: string[], title: string, value: unknown): void {
    if (!Array.isArray(value) || value.length === 0) return;
    const items = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    if (items.length > 0) lines.push(`${title}:\n${items.map((item, index) => `${index + 1}. ${this.cleanText(item)}`).join('\n')}`);
  }

  private format(value: unknown): string {
    if (typeof value === 'string') return this.cleanText(value);
    if (Array.isArray(value)) return value.map((item, index) => `${index + 1}. ${this.format(item)}`).join('\n');
    if (value && typeof value === 'object') {
      return Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !this.isTechnicalField(key))
        .map(([key, item]) => `${this.friendlyFieldLabel(key)}:\n${this.format(item)}`)
        .join('\n\n');
    }
    return String(value ?? '');
  }

  private asObject(value: unknown): Record<string, unknown> {
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : {};
  }

  private readString(value: unknown, key: string): string {
    const item = this.asObject(value)[key];
    return typeof item === 'string' ? this.cleanText(item) : '';
  }

  private friendlyFieldLabel(value: string): string {
    const labels: Record<string, string> = {
      emailSubject: 'Assunto',
      emailBody: 'Mensagem',
      subject: 'Assunto',
      body: 'Mensagem',
      tone: 'Tom da mensagem',
      question: 'Pergunta',
      suggestedAnswer: 'Resposta sugerida',
      objection: 'Dúvida',
      counterArgument: 'Como responder',
      pitch30s: 'Apresentação curta',
      pitch60s: 'Apresentação completa',
      strengths: 'Pontos fortes',
      attentionPoints: 'Pontos para revisar',
      recommendations: 'Próximos passos',
      improvements: 'Melhorias feitas',
    };
    return labels[value] ?? value
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase());
  }

  private isTechnicalField(value: string): boolean {
    return new Set([
      'alignmentScore',
      'keywords',
      'version',
      'template_key',
      'lang',
      'format',
      'recommended',
      'id',
    ]).has(value);
  }

  private cleanText(value: string): string {
    return value
      .replace(/\bATS\b/gi, 'sistemas de seleção')
      .replace(/\bcompatibilidade\b/gi, 'alinhamento')
      .replace(/\balignment\b/gi, 'alinhamento')
      .replace(/\bscore\b/gi, 'resultado')
      .replace(/\bJSON\b/gi, 'arquivo')
      .replace(/\btemplates?\b/gi, 'modelos')
      .replace(/\bpitch\b/gi, 'apresentação');
  }

  private escape(value: string): string {
    return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
  }
}
