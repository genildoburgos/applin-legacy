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
      'A IA encontrou 3 ajustes no seu currículo',
    );
    expect(buildPaywallRecoverySubject('paywall_recovery_5')).toBe(
      'Lembrete sobre seu currículo',
    );
  });

  it('personalizes subject with candidate first name', () => {
    expect(buildPaywallRecoverySubject('paywall_recovery_1', 'Jane Silva')).toBe(
      'Jane, a IA encontrou 3 ajustes no seu currículo',
    );
    expect(buildPaywallRecoverySubject('paywall_recovery_5', 'Carlos')).toBe(
      'Carlos, lembrete sobre seu currículo',
    );
  });

  it('anchors recovery step 1 on 7-day availability and PDF delivery', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_1',
    });
    const text = buildPaywallRecoveryText({
      ...baseInput,
      type: 'paywall_recovery_1',
    });

    expect(html).toContain('disponível por 7 dias');
    expect(html).toContain('PDF final, o DOCX editável e o relatório ATS completo');
    expect(html).not.toContain('O PDF e o DOCX editável estão prontos');
    expect(text).toContain('PDF final, o DOCX editável e o relatório ATS completo');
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

  it('renders personalized data inline when available', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_1',
      personalizedData: {
        alignmentScore: 65,
        jobTitle: 'Engenheiro de Software',
        matchedKeywords: ['java', 'apis rest'],
        missingKeywords: ['kubernetes', 'aws'],
        totalMatchedCount: 12,
        totalMissingCount: 34,
      },
    });

    expect(html).toContain('Score ATS: 65%');
    expect(html).toContain('Engenheiro de Software');
    expect(html).toContain('java');
    expect(html).toContain('kubernetes');
    expect(html).toContain('+10 mais');
    expect(html).toContain('+32 ausentes');
  });

  it('uses PERSONAL_PLAIN layout (no logo, no branded button)', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_1',
    });

    expect(html).not.toContain('cid:logo-full');
    expect(html).not.toContain('background-color: #d99a00');
    expect(html).toContain('color: #1a0dab'); // plain link style
  });
});
