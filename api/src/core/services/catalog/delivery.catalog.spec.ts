import { MaterialType } from './plan.catalog';
import {
  getDeliveryDocumentsForPlan,
  KIT_DELIVERY_DOCUMENTS,
  KIT_DELIVERY_PLAN_MATRIX,
} from './delivery.catalog';

describe('Kit delivery catalog', () => {
  it('defines only PDF and DOCX as customer-facing formats', () => {
    const documents = Object.values(KIT_DELIVERY_DOCUMENTS);

    expect(documents.every((document) => ['PDF', 'DOCX'].includes(document.format))).toBe(true);
    expect(documents.every((document) => !document.filename.endsWith('.json'))).toBe(true);
  });

  it('delivers only the two resume files in the curriculum plan', () => {
    expect(KIT_DELIVERY_PLAN_MATRIX.CURRICULUM_PRO).toEqual(['RESUME_PDF', 'RESUME_DOCX']);
  });

  it('keeps the application materials separate from the cover letter', () => {
    const documents = getDeliveryDocumentsForPlan('APPLICATION_KIT');
    const ids = documents.map((document) => document.id);

    expect(ids).toContain('APPLICATION_MATERIALS_PDF');
    expect(ids).toContain('COVER_LETTER_PDF');
    expect(KIT_DELIVERY_DOCUMENTS.APPLICATION_MATERIALS_PDF.source).toMatchObject({
      kind: 'SECTIONS',
    });
    expect(KIT_DELIVERY_DOCUMENTS.COVER_LETTER_PDF.source).toMatchObject({
      kind: 'SECTIONS',
    });
  });

  it('includes all application documents and the pitch in the interview plan', () => {
    const ids = getDeliveryDocumentsForPlan('INTERVIEW_KIT').map((document) => document.id);

    expect(ids).toEqual([
      'RESUME_PDF',
      'RESUME_DOCX',
      'ADAPTED_RESUME_PDF',
      'ADAPTED_RESUME_DOCX',
      'APPLICATION_MATERIALS_WITH_PITCH_PDF',
      'COVER_LETTER_PDF',
      'INTERVIEW_PREPARATION_PDF',
    ]);
    const source = KIT_DELIVERY_DOCUMENTS.APPLICATION_MATERIALS_WITH_PITCH_PDF.source;
    expect(source.kind).toBe('SECTIONS');
    if (source.kind === 'SECTIONS') {
      expect(source.sections.map((section) => section.materialType)).toEqual([
        MaterialType.COMPATIBILITY_REPORT,
        MaterialType.WHATSAPP_MESSAGE,
        MaterialType.EMAIL_TEXT,
        MaterialType.PERSONAL_PITCH_30S,
        MaterialType.PERSONAL_PITCH_60S,
      ]);
    }
  });

  it('uses plain customer-facing names without technical delivery terms', () => {
    const documents = Object.values(KIT_DELIVERY_DOCUMENTS);
    const visibleText = documents
      .flatMap((document) => [document.label, document.title])
      .join(' ')
      .toLowerCase();

    expect(visibleText).not.toContain('ats');
    expect(visibleText).not.toContain('json');
    expect(visibleText).not.toContain('compatibilidade');
    expect(visibleText).not.toContain('template');
  });

  it('has a delivery manifest for every catalog product', () => {
    const products = ['RESUME_OPTIMIZATION', 'RESUME_PDF', 'RESUME_ADAPTATION', 'COVER_LETTER', 'APPLICATION_MATERIALS', 'INTERVIEW_PREPARATION', 'APPLICATION_KIT', 'INTERVIEW_KIT'] as const;

    for (const product of products) {
      expect(getDeliveryDocumentsForPlan(product).length).toBeGreaterThan(0);
    }
  });
});
