import { Injectable } from '@nestjs/common';
import { GotenbergPdfService } from '../../infrastructure/renderer/services/gotenberg-pdf.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import type { MaterialType } from './catalog/plan.catalog';
import { KIT_ARTIFACT_CONTENT_TYPES, type KitArtifactRecord } from './interfaces/kit.interfaces';

export type KitDeliveryGroup = 'APPLICATION' | 'INTERVIEW';

@Injectable()
export class KitDeliveryArtifactService {
  constructor(
    private readonly gotenberg: GotenbergPdfService,
    private readonly s3: S3Service,
  ) {}

  async createPdf(
    kitId: string,
    group: KitDeliveryGroup,
    materials: ReadonlyMap<MaterialType, unknown>,
    language: 'pt' | 'en' | 'es' = 'pt',
  ): Promise<KitArtifactRecord> {
    const sections = [...materials.entries()]
      .filter(([, value]) => value !== undefined)
      .map(([type, value]) => `<section><h2>${this.escape(type)}</h2><pre>${this.escape(this.format(value))}</pre></section>`)
      .join('');
    if (!sections) throw new Error(`No generated materials available for ${group}`);

    const labels = { pt: 'Materiais do kit de candidatura', en: 'Application kit materials', es: 'Materiales del kit de candidatura' };
    const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><style>
      @page { size: A4; margin: 18mm; } body { font-family: Arial, sans-serif; color: #1f2937; }
      h1 { color: #243b53; border-bottom: 2px solid #d99a00; padding-bottom: 10px; }
      h2 { color: #334e68; margin-top: 26px; } pre { white-space: pre-wrap; font: 14px/1.55 Arial, sans-serif; }
      section { break-inside: avoid; }
    </style></head><body><h1>${labels[language]}</h1>${sections}</body></html>`;
    const buffer = await this.gotenberg.generatePdfFromHtml(html, kitId);
    const key = `kits/${kitId}/${group === 'APPLICATION' ? 'application-materials' : 'interview-materials'}.pdf`;
    await this.s3.uploadBufferWithKey(buffer, key, KIT_ARTIFACT_CONTENT_TYPES.PDF);
    return { artifactType: 'PDF', contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF, schemaVersion: 1, s3Key: key, generatedAt: Date.now() };
  }

  private format(value: unknown): string {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map((item, index) => `${index + 1}. ${this.format(item)}`).join('\n');
    if (value && typeof value === 'object') {
      return Object.entries(value as Record<string, unknown>)
        .map(([key, item]) => `${this.humanize(key)}:\n${this.format(item)}`)
        .join('\n\n');
    }
    return String(value ?? '');
  }

  private humanize(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/^./, (char) => char.toUpperCase());
  }

  private escape(value: string): string {
    return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
  }
}
