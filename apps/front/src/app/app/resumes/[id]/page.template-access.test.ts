import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('ResumeDetailPage template access wiring', () => {
  it('does not include Harvard-specific paywall gating in editor flow', () => {
    const source = readFileSync('src/app/app/resumes/[id]/page.tsx', 'utf8');

    expect(source).not.toContain('reason="harvard"');
    expect(source).not.toContain('onTemplateAttempt');
    expect(source).not.toContain('setIsHarvardPaywallOpen');
  });
});
