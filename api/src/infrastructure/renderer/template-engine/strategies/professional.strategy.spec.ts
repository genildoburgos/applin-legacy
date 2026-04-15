import { HarvardStrategy } from './harvard.strategy';
import { ProfessionalStrategy } from './professional.strategy';
import { pdfLabelsForLanguage, type ResumeData } from '../../types/pdf-renderer.types';

function minimalResume(overrides: Partial<ResumeData> = {}): ResumeData {
  return {
    name: 'João',
    title: 'Engenheiro',
    email: 'j@example.com',
    phone_e164: '',
    phone_display: '',
    location: '',
    linkedin_url: '',
    github_url: '',
    website_url: '',
    summary: '',
    skills: [],
    projects: [],
    experience: [],
    education: [],
    languages: [],
    certifications: [],
    template_key: 'professional',
    lang: 'pt',
    htmlLang: 'pt',
    pdfLabels: pdfLabelsForLanguage('pt'),
    ...overrides,
  };
}

describe('ProfessionalStrategy', () => {
  function createStrategy(): ProfessionalStrategy {
    return new ProfessionalStrategy(new HarvardStrategy());
  }

  it('exposes templateId professional', () => {
    const strategy = createStrategy();
    expect(strategy.templateId).toBe('professional');
  });

  it('sets hasSidebar false when skills, certifications and languages are empty', () => {
    const strategy = createStrategy();
    const view = strategy.buildView(minimalResume());
    expect(view.hasSidebar).toBe(false);
  });

  it('sets hasSidebar true when skills are present', () => {
    const strategy = createStrategy();
    const view = strategy.buildView(
      minimalResume({ skills: [{ group: 'Dev', items: ['TS'] }] }),
    );
    expect(view.hasSidebar).toBe(true);
    expect(view.skills).toEqual(['Dev: TS']);
  });

  it('sets hasSidebar true when only certifications exist', () => {
    const strategy = createStrategy();
    const view = strategy.buildView(
      minimalResume({
        certifications: [{ name: 'AWS', issuer: 'Amazon', date: '2024' }],
      }),
    );
    expect(view.hasSidebar).toBe(true);
  });

  it('inherits Harvard mapping for experience dates from date string', () => {
    const strategy = createStrategy();
    const view = strategy.buildView(
      minimalResume({
        experience: [
          {
            role: 'Dev',
            company: 'Co',
            date: '2020 — 2021',
            location: '',
            startDate: '',
            endDate: '',
            bullets: [],
          },
        ],
      }),
    );
    expect(view.experience).toHaveLength(1);
    expect((view.experience as { startDate: string; endDate: string }[])[0].startDate).toBe(
      '2020',
    );
    expect((view.experience as { startDate: string; endDate: string }[])[0].endDate).toBe(
      '2021',
    );
  });
});
