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
      'Sua versao otimizada expira em 7 dias',
    );
    expect(buildPaywallRecoverySubject('paywall_recovery_5')).toBe(
      'Sua versao otimizada expira amanha',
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

    expect(html).toContain('Sua versao otimizada fica disponivel por 7 dias');
    expect(html).toContain('Ao desbloquear agora, voce recebe o PDF final');
    expect(html).not.toContain('O PDF e o DOCX editavel estao prontos');
    expect(text).toContain('Ao desbloquear agora, voce recebe o PDF final');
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

    expect(html).toContain('Amanha, este acesso expira.');
    expect(html).toContain('PDF, o DOCX editavel e o relatorio ATS completo');
    expect(html).not.toContain('serao removidos de nossos servidores');
    expect(text).toContain('Amanha, este acesso expira.');
  });
});
