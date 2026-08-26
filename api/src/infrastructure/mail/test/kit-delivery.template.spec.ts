import {
  buildKitDeliveryHtml,
  buildKitDeliveryText,
} from '../templates/transactional.templates';

describe('Kit delivery email template', () => {
  const input = {
    attachments: [{ filename: 'curriculo.pdf', label: 'Currículo em PDF', sizeBytes: 1024 }],
    candidateName: 'Maria Silva',
    targetRole: 'Analista Administrativo',
    supportWhatsAppUrl: 'https://wa.me/5511999999999',
  };

  it('personalizes the message and uses WhatsApp support without an S3 button', () => {
    const html = buildKitDeliveryHtml(input);

    expect(html).toContain('Olá, Maria Silva.');
    expect(html).toContain('Analista Administrativo');
    expect(html).toContain('Fale com o suporte pelo WhatsApp');
    expect(html).toContain('https://wa.me/5511999999999');
    expect(html).not.toContain('Acessar meus materiais');
    expect(html).not.toContain('s3');
    expect(html).not.toContain('accessUrl');
  });

  it('keeps the plain-text alternative personalized and free of S3 access links', () => {
    const text = buildKitDeliveryText(input);

    expect(text).toContain('Olá, Maria Silva.');
    expect(text).toContain('Analista Administrativo');
    expect(text).toContain('https://wa.me/5511999999999');
    expect(text).not.toContain('Acesso seguro alternativo');
    expect(text).not.toContain('s3');
  });
});
