import { MaterialType, type PlanId } from './plan.catalog';
import { KIT_ARTIFACT_CONTENT_TYPES } from '../interfaces/service.interfaces';

/**
 * Contrato dos arquivos que podem chegar ao cliente por e-mail.
 *
 * Os materiais internos da IA continuam sendo identificados por MaterialType
 * e podem ser persistidos como metadados. Eles não fazem parte deste contrato
 * de entrega e, portanto, não devem ser anexados diretamente.
 */
export type KitDeliveryDocumentId =
  | 'RESUME_PDF'
  | 'RESUME_DOCX'
  | 'ADAPTED_RESUME_PDF'
  | 'ADAPTED_RESUME_DOCX'
  | 'APPLICATION_MATERIALS_PDF'
  | 'APPLICATION_MATERIALS_WITH_PITCH_PDF'
  | 'COVER_LETTER_PDF'
  | 'INTERVIEW_PREPARATION_PDF';

export type KitDeliveryDocumentFormat = 'PDF' | 'DOCX';

export interface KitDeliverySectionDefinition {
  readonly materialType: MaterialType;
  readonly title: string;
}

interface MaterialDocumentDefinition {
  readonly kind: 'MATERIAL';
  readonly materialType: MaterialType;
}

interface ArtifactDocumentDefinition {
  readonly kind: 'ARTIFACT';
  /** Material interno usado para gerar este arquivo, quando aplicável. */
  readonly materialType?: MaterialType;
}

interface SectionsDocumentDefinition {
  readonly kind: 'SECTIONS';
  readonly sections: readonly KitDeliverySectionDefinition[];
}

export interface KitDeliveryDocumentDefinition {
  readonly id: KitDeliveryDocumentId;
  readonly filename: string;
  readonly format: KitDeliveryDocumentFormat;
  readonly contentType: (typeof KIT_ARTIFACT_CONTENT_TYPES)[KitDeliveryDocumentFormat];
  /** Nome exibido na lista de anexos do e-mail. */
  readonly label: string;
  /** Título principal usado dentro do PDF. */
  readonly title: string;
  readonly source: MaterialDocumentDefinition | ArtifactDocumentDefinition | SectionsDocumentDefinition;
}

const applicationSections: readonly KitDeliverySectionDefinition[] = [
  { materialType: MaterialType.COMPATIBILITY_REPORT, title: 'Análise do currículo e da vaga' },
  { materialType: MaterialType.WHATSAPP_MESSAGE, title: 'Mensagem para WhatsApp' },
  { materialType: MaterialType.EMAIL_TEXT, title: 'Mensagem de e-mail' },
];

const applicationSectionsWithPitch: readonly KitDeliverySectionDefinition[] = [
  ...applicationSections,
  { materialType: MaterialType.PERSONAL_PITCH_30S, title: 'Como se apresentar em 30 segundos' },
  { materialType: MaterialType.PERSONAL_PITCH_60S, title: 'Como se apresentar em 60 segundos' },
];

const interviewSections: readonly KitDeliverySectionDefinition[] = [
  { materialType: MaterialType.INTERVIEW_QUESTIONS, title: 'Perguntas da entrevista' },
  { materialType: MaterialType.SUGGESTED_ANSWERS, title: 'Respostas sugeridas' },
  { materialType: MaterialType.OBJECTIONS, title: 'Como responder a dúvidas' },
];

const interviewSectionsWithPitch: readonly KitDeliverySectionDefinition[] = [
  ...interviewSections,
  { materialType: MaterialType.PERSONAL_PITCH_30S, title: 'Como se apresentar em 30 segundos' },
  { materialType: MaterialType.PERSONAL_PITCH_60S, title: 'Como se apresentar em 60 segundos' },
];

export const KIT_DELIVERY_DOCUMENTS: Record<KitDeliveryDocumentId, KitDeliveryDocumentDefinition> = {
  RESUME_PDF: {
    id: 'RESUME_PDF',
    filename: 'curriculo.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Currículo otimizado em PDF',
    title: 'Seu currículo',
    source: { kind: 'MATERIAL', materialType: MaterialType.PDF },
  },
  RESUME_DOCX: {
    id: 'RESUME_DOCX',
    filename: 'curriculo.docx',
    format: 'DOCX',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.DOCX,
    label: 'Currículo em Word',
    title: 'Seu currículo',
    source: { kind: 'MATERIAL', materialType: MaterialType.DOCX },
  },
  ADAPTED_RESUME_PDF: {
    id: 'ADAPTED_RESUME_PDF',
    filename: 'curriculo-adaptado.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Currículo adaptado para a vaga em PDF',
    title: 'Seu currículo adaptado para a vaga',
    source: { kind: 'ARTIFACT', materialType: MaterialType.ADAPTED_RESUME },
  },
  ADAPTED_RESUME_DOCX: {
    id: 'ADAPTED_RESUME_DOCX',
    filename: 'curriculo-adaptado.docx',
    format: 'DOCX',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.DOCX,
    label: 'Currículo adaptado para a vaga em Word',
    title: 'Seu currículo adaptado para a vaga',
    source: { kind: 'ARTIFACT', materialType: MaterialType.ADAPTED_RESUME },
  },
  APPLICATION_MATERIALS_PDF: {
    id: 'APPLICATION_MATERIALS_PDF',
    filename: 'materiais-de-candidatura.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Materiais de candidatura',
    title: 'Materiais para sua candidatura',
    source: { kind: 'SECTIONS', sections: applicationSections },
  },
  APPLICATION_MATERIALS_WITH_PITCH_PDF: {
    id: 'APPLICATION_MATERIALS_WITH_PITCH_PDF',
    filename: 'materiais-de-candidatura.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Materiais de candidatura',
    title: 'Materiais para sua candidatura',
    source: { kind: 'SECTIONS', sections: applicationSectionsWithPitch },
  },
  COVER_LETTER_PDF: {
    id: 'COVER_LETTER_PDF',
    filename: 'carta-de-apresentacao.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Carta de apresentação',
    title: 'Carta de apresentação',
    source: {
      kind: 'SECTIONS',
      sections: [{ materialType: MaterialType.COVER_LETTER, title: 'Carta de apresentação' }],
    },
  },
  INTERVIEW_PREPARATION_PDF: {
    id: 'INTERVIEW_PREPARATION_PDF',
    filename: 'preparacao-para-entrevista.pdf',
    format: 'PDF',
    contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
    label: 'Preparação para a entrevista',
    title: 'Preparação para a entrevista',
    source: { kind: 'SECTIONS', sections: interviewSectionsWithPitch },
  },
};

/** Matriz oficial dos arquivos que cada plano deve entregar ao cliente. */
export const KIT_DELIVERY_PLAN_MATRIX: Record<PlanId, readonly KitDeliveryDocumentId[]> = {
  CURRICULUM_PRO: ['RESUME_PDF', 'RESUME_DOCX'],
  RESUME_OPTIMIZATION: ['RESUME_PDF', 'RESUME_DOCX'],
  RESUME_PDF: ['RESUME_PDF'],
  RESUME_ADAPTATION: ['ADAPTED_RESUME_PDF', 'ADAPTED_RESUME_DOCX'],
  COVER_LETTER: ['COVER_LETTER_PDF'],
  APPLICATION_MATERIALS: ['APPLICATION_MATERIALS_PDF'],
  INTERVIEW_PREPARATION: ['INTERVIEW_PREPARATION_PDF'],
  APPLICATION_KIT: [
    'RESUME_PDF',
    'RESUME_DOCX',
    'ADAPTED_RESUME_PDF',
    'ADAPTED_RESUME_DOCX',
    'APPLICATION_MATERIALS_PDF',
    'COVER_LETTER_PDF',
  ],
  INTERVIEW_KIT: [
    'RESUME_PDF',
    'RESUME_DOCX',
    'ADAPTED_RESUME_PDF',
    'ADAPTED_RESUME_DOCX',
    'APPLICATION_MATERIALS_WITH_PITCH_PDF',
    'COVER_LETTER_PDF',
    'INTERVIEW_PREPARATION_PDF',
  ],
};

export function getDeliveryDocumentsForPlan(
  planId: PlanId,
): readonly KitDeliveryDocumentDefinition[] {
  const documentIds = KIT_DELIVERY_PLAN_MATRIX[planId];
  if (!documentIds) throw new Error(`No delivery manifest for product: ${planId}`);
  return documentIds.map((documentId) => KIT_DELIVERY_DOCUMENTS[documentId]);
}
