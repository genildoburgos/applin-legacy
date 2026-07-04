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

  it('recovery 1 mentions PDF delivery and uses curiosity angle', () => {
    const html = buildPaywallRecoveryHtml({ ...baseInput, type: 'paywall_recovery_1' });
    const text = buildPaywallRecoveryText({ ...baseInput, type: 'paywall_recovery_1' });

    expect(html).toContain('PDF final, a versão DOCX editável e o relatório completo');
    expect(html).toContain('responde aqui que explico');
    expect(html).not.toContain('O PDF e o DOCX editável estão prontos');
    expect(text).toContain('PDF final');
  });

  it('recovery 2 educates about ATS without showing personalized data', () => {
    const html = buildPaywallRecoveryHtml({
      ...baseInput,
      type: 'paywall_recovery_2',
      personalizedData: {
        alignmentScore: 65,
        jobTitle: 'Dev',
        matchedKeywords: ['java'],
        missingKeywords: ['aws'],
        totalMatchedCount: 1,
        totalMissingCount: 1,
      },
    });

    expect(html).toContain('filtro chamado ATS');
    expect(html).toContain('Dev');
    expect(html).toContain('Ver o que a IA ajustou');
    // Recovery 2 should NOT show the ATS Score block (reserved for 1, 3, 5)
    expect(html).not.toContain('Score ATS:');
  });

  it('recovery 5 uses honest expiry and reverse psychology', () => {
    const html = buildPaywallRecoveryHtml({ ...baseInput, type: 'paywall_recovery_5' });
    const text = buildPaywallRecoveryText({ ...baseInput, type: 'paywall_recovery_5' });

    expect(html).toContain('expira amanhã');
    expect(html).toContain('Se não faz sentido agora, sem problema');
    expect(html).not.toContain('serão removidos de nossos servidores');
    expect(text).toContain('expira amanhã');
  });

  it('renders personalized data inline when available (recovery 1)', () => {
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
    const html = buildPaywallRecoveryHtml({ ...baseInput, type: 'paywall_recovery_1' });

    expect(html).not.toContain('logo-full.png');
    expect(html).not.toContain('background-color: #d99a00');
    expect(html).toContain('color: #1a0dab'); // plain link style
  });

  it('each recovery email uses a unique CTA text', () => {
    const ctas = [1, 2, 3, 4, 5].map((n) => {
      const html = buildPaywallRecoveryHtml({
        ...baseInput,
        type: `paywall_recovery_${n}` as any,
      });
      const match = html.match(/underline;">(.*?)<\/a>/);
      return match?.[1] || '';
    });

    // All CTAs should be unique
    const unique = new Set(ctas);
    expect(unique.size).toBe(5);
  });

  it('recovery 4 includes timing insight', () => {
    const html = buildPaywallRecoveryHtml({ ...baseInput, type: 'paywall_recovery_4' });
    expect(html).toContain('primeiras 48h');
  });
});
