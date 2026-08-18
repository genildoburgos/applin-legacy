import { describe, expect, it } from 'vitest';
import {
  getLandingPageConfig,
  isValidLpVariant,
  landingPagesRegistry,
} from './landingPages';

describe('landingPages config registry', () => {
  it('validates known variants correctly', () => {
    expect(isValidLpVariant('instagram')).toBe(true);
    expect(isValidLpVariant('google')).toBe(true);
    expect(isValidLpVariant('estagio')).toBe(true);
    expect(isValidLpVariant('nonexistent_variant')).toBe(false);
  });

  it('retrieves config for valid variants without silent fallback', () => {
    const config = getLandingPageConfig('instagram');
    expect(config.slug).toBe('instagram');
    expect(config.category).toBe('channel');
    expect(config.status).toBe('validated');
    expect(config.canonicalPath).toBe('/lp/instagram');
    expect(config.sections.length).toBeGreaterThan(0);
  });

  it('throws an explicit error when requesting an invalid variant', () => {
    expect(() => getLandingPageConfig('invalid_variant_key')).toThrowError(
      /Variante de landing page inválida: "invalid_variant_key"/
    );
  });

  it('ensures all registered landing pages have complete hero and section data', () => {
    Object.entries(landingPagesRegistry).forEach(([key, page]) => {
      expect(page.slug).toBe(key);
      expect(page.sections).toBeDefined();
      expect(Array.isArray(page.sections)).toBe(true);
      expect(page.sections.length).toBeGreaterThan(0);
      expect(page.hero).toBeDefined();
      expect(page.hero.headline).toBeTruthy();
      expect(page.hero.ctaLabel).toBeTruthy();
    });
  });
});
