import { KitDeliveryArtifactService } from '../kit-delivery-artifact.service';
import { MaterialType } from '../catalog/plan.catalog';
import { KIT_ARTIFACT_CONTENT_TYPES } from '../interfaces/kit.interfaces';

describe('KitDeliveryArtifactService', () => {
  function createService() {
    const gotenberg = {
      generatePdfFromHtml: jest.fn().mockResolvedValue(Buffer.from('pdf')),
    };
    const s3 = {
      uploadBufferWithKey: jest.fn().mockResolvedValue({ key: 'uploaded-key' }),
    };
    return {
      service: new KitDeliveryArtifactService(gotenberg as never, s3 as never),
      gotenberg,
      s3,
    };
  }

  it('creates a candidature PDF without the cover letter', async () => {
    const { service, gotenberg, s3 } = createService();
    const materials = new Map<MaterialType, unknown>([
      [MaterialType.COMPATIBILITY_REPORT, { strengths: ['Experiência relevante'] }],
      [MaterialType.WHATSAPP_MESSAGE, { whatsappMessage: 'Olá, envio meu currículo.' }],
      [MaterialType.EMAIL_TEXT, { emailSubject: 'Candidatura', emailBody: 'Segue meu currículo.' }],
      [MaterialType.COVER_LETTER, { subject: 'Carta', body: 'Texto da carta.' }],
    ]);

    const result = await service.createPdf('kit-1', 'APPLICATION_MATERIALS_PDF', materials);
    const html = gotenberg.generatePdfFromHtml.mock.calls[0][0] as string;

    expect(result).toMatchObject({
      artifactType: 'PDF',
      contentType: KIT_ARTIFACT_CONTENT_TYPES.PDF,
      s3Key: 'uploaded-key',
    });
    expect(s3.uploadBufferWithKey).toHaveBeenCalledWith(
      Buffer.from('pdf'),
      'kits/kit-1/materiais-de-candidatura.pdf',
      KIT_ARTIFACT_CONTENT_TYPES.PDF,
    );
    expect(html).toContain('Materiais para sua candidatura');
    expect(html).toContain('Análise do currículo e da vaga');
    expect(html).toContain('Mensagem para WhatsApp');
    expect(html).not.toContain('COMPATIBILITY_REPORT');
    expect(html).not.toContain('Carta de apresentação');
  });

  it('creates an independent cover letter PDF', async () => {
    const { service, gotenberg } = createService();
    const materials = new Map<MaterialType, unknown>([
      [MaterialType.COVER_LETTER, { subject: 'Candidatura', body: 'Apresento minha experiência.' }],
    ]);

    await service.createPdf('kit-1', 'COVER_LETTER_PDF', materials);
    const html = gotenberg.generatePdfFromHtml.mock.calls[0][0] as string;

    expect(html).toContain('Carta de apresentação');
    expect(html).toContain('Apresento minha experiência.');
    expect(html).not.toContain('WHATSAPP_MESSAGE');
  });

  it('keeps the pitch in the application PDF and separates interview preparation', async () => {
    const { service, gotenberg } = createService();
    const interview = {
      questions: [{ question: 'Fale sobre você.', suggestedAnswer: 'Tenho experiência na área.' }],
      objections: [{ objection: 'Você tem disponibilidade?', counterArgument: 'Sim, conforme combinado.' }],
      pitch30s: 'Apresentação curta.',
      pitch60s: 'Apresentação completa.',
    };
    const materials = new Map<MaterialType, unknown>([
      [MaterialType.COMPATIBILITY_REPORT, { strengths: ['Organização'] }],
      [MaterialType.WHATSAPP_MESSAGE, { whatsappMessage: 'Mensagem curta.' }],
      [MaterialType.EMAIL_TEXT, { emailSubject: 'Candidatura', emailBody: 'Mensagem de e-mail.' }],
      [MaterialType.INTERVIEW_QUESTIONS, interview],
      [MaterialType.SUGGESTED_ANSWERS, interview],
      [MaterialType.OBJECTIONS, interview],
      [MaterialType.PERSONAL_PITCH_30S, interview],
      [MaterialType.PERSONAL_PITCH_60S, interview],
    ]);

    await service.createPdf('kit-1', 'APPLICATION_MATERIALS_WITH_PITCH_PDF', materials);
    const applicationHtml = gotenberg.generatePdfFromHtml.mock.calls[0][0] as string;
    await service.createPdf('kit-1', 'INTERVIEW_PREPARATION_PDF', materials);
    const interviewHtml = gotenberg.generatePdfFromHtml.mock.calls[1][0] as string;

    expect(applicationHtml).toContain('Apresentação curta.');
    expect(applicationHtml).toContain('Apresentação completa.');
    expect(interviewHtml).toContain('Fale sobre você.');
    expect(interviewHtml).toContain('Tenho experiência na área.');
    expect(interviewHtml).not.toContain('Apresentação curta.');
    expect(interviewHtml).not.toContain('PERSONAL_PITCH_30S');
  });

  it('does not expose technical fields or terms in the visible PDF text', async () => {
    const { service, gotenberg } = createService();
    const materials = new Map<MaterialType, unknown>([
      [MaterialType.COMPATIBILITY_REPORT, {
        alignmentScore: 92,
        keywords: ['Node.js'],
        strengths: ['Compatibilidade ATS alta'],
        recommendations: ['Revise o template e o score antes do envio.'],
      }],
      [MaterialType.WHATSAPP_MESSAGE, { whatsappMessage: 'Mensagem de teste.' }],
      [MaterialType.EMAIL_TEXT, { emailSubject: 'Assunto', emailBody: 'Mensagem de teste.' }],
    ]);

    await service.createPdf('kit-1', 'APPLICATION_MATERIALS_PDF', materials);
    const html = gotenberg.generatePdfFromHtml.mock.calls[0][0] as string;
    const visibleText = html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .toLowerCase();

    expect(visibleText).toContain('sistemas de seleção alta');
    expect(visibleText).toContain('modelos e o resultado');
    expect(visibleText).not.toContain('compatibility_report');
    expect(visibleText).not.toContain('alignmentscore');
    expect(visibleText).not.toContain('keywords');
    expect(visibleText).not.toMatch(/\bats\b/);
    expect(visibleText).not.toContain('compatibilidade');
    expect(visibleText).not.toContain('score');
    expect(visibleText).not.toContain('template');
  });
});
