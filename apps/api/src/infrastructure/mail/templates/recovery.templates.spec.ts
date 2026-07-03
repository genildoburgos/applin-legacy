import {
  buildPaywallRecoveryHtml,
  buildPaywallRecoverySubject,
  buildPaywallRecoveryText,
} from './recovery.templates';

describe('recovery templates', () => {
  const baseInput = {
    candidateName: 'Jane',
    checkoutUrl: 'https://applin.com.br/canvas?resumeId=res_1&token=tok_1',
    generatedAt: new Date('2026-06-05T12:00:00.000Z'),
  };

  it('uses the updated recovery subjects', () => {
    expect(buildPaywallRecoverySubject('paywall_recovery_1')).toBe(
      '3 pontos que estão travando seu currículo no ATS',
    );
    expect(buildPaywallRecoverySubject('paywall_recovery_5')).toBe(
      'Último aviso: seu acesso expira amanhã',
    );
  });

  it('personalizes subject with candidate first name', () => {
    expect(buildPaywallRecoverySubject('paywall_recovery_1', 'Jane Silva')).toBe(
      'Jane, 3 pontos que estão travando seu currículo no ATS',
    );
    expect(buildPaywallRecoverySubject('paywall_recovery_5', 'Carlos')).toBe(
      'Carlos, último aviso: seu acesso expira amanhã',
    );
  });

  it('anchors recovery step 1 on expiring access and conditional delivery', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_1',
    });
    const text = buildPaywallRecoveryText({
      ...baseInput,
      type: 'paywall_recovery_1',
    });

    expect(html).toContain('Sua versão otimizada fica disponível por 7 dias');
    expect(html).toContain('Ao desbloquear agora, você recebe o PDF final');
    expect(html).not.toContain('O PDF e o DOCX editável estão prontos');
    expect(text).toContain('Ao desbloquear agora, você recebe o PDF final');
  });

  it('keeps recovery step 5 aligned with access expiry on the next day', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_5',
    });
    const text = buildPaywallRecoveryText({
      ...baseInput,
      type: 'paywall_recovery_5',
    });

    expect(html).toContain('Amanhã, este acesso expira.');
    expect(html).toContain('PDF, o DOCX editável e o relatório ATS completo');
    expect(html).not.toContain('serão removidos de nossos servidores');
    expect(text).toContain('Amanhã, este acesso expira.');
  });
});
