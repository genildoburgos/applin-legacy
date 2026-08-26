import { DeliveryService, type ServiceDeliveryOrder } from '../delivery.service';
import { KIT_ARTIFACT_CONTENT_TYPES, type KitRecord } from '../interfaces/service.interfaces';

function createCompletedKit(serviceId: ServiceDeliveryOrder['serviceId']): KitRecord {
  const materials: KitRecord['materials'] = {
    OPTIMIZED_RESUME: {
      status: 'COMPLETED',
      s3Key: 'kits/kit-1/metadata/OPTIMIZED_RESUME.json',
      artifactType: 'JSON',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.JSON,
      generatedAt: Date.now(),
      error: null,
    },
    ATS_TEMPLATES: {
      status: 'COMPLETED',
      s3Key: 'kits/kit-1/metadata/ATS_TEMPLATES.json',
      artifactType: 'JSON',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.JSON,
      generatedAt: Date.now(),
      error: null,
    },
    PDF: {
      status: 'COMPLETED',
      s3Key: 'kits/kit-1/resume.pdf',
      artifactType: 'PDF',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
      generatedAt: Date.now(),
      error: null,
    },
    DOCX: {
      status: 'COMPLETED',
      s3Key: 'kits/kit-1/resume.docx',
      artifactType: 'DOCX',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.DOCX,
      generatedAt: Date.now(),
      error: null,
    },
    ADAPTED_RESUME: {
      status: 'COMPLETED',
      s3Key: 'kits/kit-1/metadata/ADAPTED_RESUME.json',
      artifactType: 'JSON',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.JSON,
      generatedAt: Date.now(),
      error: null,
    },
  };

  return {
    kitId: 'kit-1',
    resumeId: 'resume-1',
    userId: 'user-1',
    serviceId,
    status: 'COMPLETED',
    materials,
    artifacts: {
      ...(serviceId !== 'CURRICULUM_PRO'
        ? {
            APPLICATION_MATERIALS_PDF: {
              artifactType: 'PDF',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/materiais-de-candidatura.pdf',
              generatedAt: Date.now(),
            },
            COVER_LETTER_PDF: {
              artifactType: 'PDF',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/carta-de-apresentacao.pdf',
              generatedAt: Date.now(),
            },
            ADAPTED_RESUME_PDF: {
              artifactType: 'PDF',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/curriculo-adaptado.pdf',
              generatedAt: Date.now(),
            },
            ADAPTED_RESUME_DOCX: {
              artifactType: 'DOCX',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.DOCX,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/curriculo-adaptado.docx',
              generatedAt: Date.now(),
            },
          }
        : {}),
      ...(serviceId === 'INTERVIEW_KIT'
        ? {
            APPLICATION_MATERIALS_WITH_PITCH_PDF: {
              artifactType: 'PDF',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/materiais-de-candidatura.pdf',
              generatedAt: Date.now(),
            },
            INTERVIEW_PREPARATION_PDF: {
              artifactType: 'PDF',
              contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
              schemaVersion: 1,
              s3Key: 'kits/kit-1/preparacao-para-entrevista.pdf',
              generatedAt: Date.now(),
            },
          }
        : {}),
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function createService(s3: { getObjectBuffer: jest.Mock; getPresignedDownloadUrl: jest.Mock }, mail: { sendKitDeliveryEmail: jest.Mock }): DeliveryService {
  return new DeliveryService(
    { send: jest.fn() } as never,
    { findByOrderId: jest.fn(), createKit: jest.fn(), requireKit: jest.fn() } as never,
    { createFailure: jest.fn() } as never,
    { generateKit: jest.fn() } as never,
    mail as never,
    s3 as never,
    { getContext: jest.fn().mockResolvedValue({ candidateData: { name: 'Maria Silva', title: 'Analista' } }) } as never,
  );
}

describe('DeliveryService customer attachments', () => {
  const orderBase: Omit<ServiceDeliveryOrder, 'serviceId'> = {
    orderId: 'order-1',
    userId: 'user-1',
    email: 'candidate@example.com',
    resumeId: 'resume-1',
  };

  it('does not attach internal JSON files to the curriculum plan', async () => {
    const s3 = {
      getObjectBuffer: jest.fn().mockResolvedValue(Buffer.from('file')),
      getPresignedDownloadUrl: jest.fn().mockResolvedValue('https://s3.example/download'),
    };
    const mail = { sendKitDeliveryEmail: jest.fn().mockResolvedValue(undefined) };
    const service = createService(s3, mail);

    await service['sendDeliveryEmail']({ ...orderBase, serviceId: 'CURRICULUM_PRO' }, createCompletedKit('CURRICULUM_PRO'));

    const input = mail.sendKitDeliveryEmail.mock.calls[0][0];
    expect(input.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual([
      'curriculo.pdf',
      'curriculo.docx',
    ]);
    expect(input.attachments.every((attachment: { contentType: string }) => [
      KIT_ARTIFACT_CONTENT_TYPES.PDF,
      KIT_ARTIFACT_CONTENT_TYPES.DOCX,
    ].includes(attachment.contentType))).toBe(true);
    expect(s3.getPresignedDownloadUrl).not.toHaveBeenCalled();
  });

  it('includes both application and interview PDFs in the complete plan', async () => {
    const s3 = {
      getObjectBuffer: jest.fn().mockResolvedValue(Buffer.from('file')),
      getPresignedDownloadUrl: jest.fn().mockResolvedValue('https://s3.example/download'),
    };
    const mail = { sendKitDeliveryEmail: jest.fn().mockResolvedValue(undefined) };
    const service = createService(s3, mail);

    await service['sendDeliveryEmail']({ ...orderBase, serviceId: 'INTERVIEW_KIT' }, createCompletedKit('INTERVIEW_KIT'));

    const input = mail.sendKitDeliveryEmail.mock.calls[0][0];
    expect(input.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual([
      'curriculo.pdf',
      'curriculo.docx',
      'curriculo-adaptado.pdf',
      'curriculo-adaptado.docx',
      'materiais-de-candidatura.pdf',
      'carta-de-apresentacao.pdf',
      'preparacao-para-entrevista.pdf',
    ]);
    expect(input.attachments.map((attachment: { label: string }) => attachment.label)).toEqual([
      'Currículo otimizado em PDF',
      'Currículo em Word',
      'Currículo adaptado para a vaga em PDF',
      'Currículo adaptado para a vaga em Word',
      'Materiais de candidatura',
      'Carta de apresentação',
      'Preparação para a entrevista',
    ]);
    expect(s3.getPresignedDownloadUrl).not.toHaveBeenCalled();
  });
});
