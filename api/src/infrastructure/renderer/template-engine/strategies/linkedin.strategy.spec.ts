import { LinkedinStrategy } from './linkedin.strategy';
import { pdfLabelsForLanguage, type ResumeData } from '../../types/pdf-renderer.types';

describe('LinkedinStrategy', () => {
  const base: ResumeData = {
    name: '  Ana Silva  ',
    title: '  Product Designer  ',
    email: 'ana@example.com',
    phone_e164: '+5511999990000',
    phone_display: '+55 11 99999-0000',
    location: 'São Paulo, BR',
    linkedin_url: 'linkedin.com/in/anasilva',
    github_url: 'github.com/anasilva',
    website_url: '',
    summary: 'Resumo profissional.',
    skills: [
      { group: 'Design', items: ['Figma', 'Sketch'] },
      { group: '', items: ['Research'] },
    ],
    projects: [],
    experience: [
      {
        role: 'Lead Designer',
        company: 'ACME',
        date: '',
        location: 'Remote',
        startDate: 'Jan 2022',
        endDate: 'Presente',
        bullets: ['Shipped redesign'],
      },
    ],
    education: [
      {
        title: 'Bacharelado em Design',
        institution: 'USP',
        subtitle: '',
        description: '',
        date: '',
        location: 'São Paulo',
        startDate: '2015',
        endDate: '2019',
      },
    ],
    languages: [{ name: 'Inglês', level: 'Avançado', note: '' }],
    certifications: [{ name: 'UX Cert', issuer: 'Org', date: '2023' }],
    template_key: 'linkedin',
    lang: 'pt',
    htmlLang: 'pt',
    pdfLabels: pdfLabelsForLanguage('pt'),
  };

  it('exposes templateId linkedin', () => {
    const strategy = new LinkedinStrategy();
    expect(strategy.templateId).toBe('linkedin');
  });

  it('buildView maps core fields and trims strings', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView(base);
    expect(view.name).toBe('Ana Silva');
    expect(view.title).toBe('Product Designer');
    expect(view.htmlLang).toBe('pt');
    expect(view.summary).toBe('Resumo profissional.');
    expect(view.labels.summary).toBe('Resumo');
  });

  it('buildView splits experience date range when start/end are empty', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView({
      ...base,
      experience: [
        {
          role: 'Dev',
          company: 'Co',
          date: '2020 — 2022',
          location: '',
          startDate: '',
          endDate: '',
          bullets: [],
        },
      ],
    });
    expect(view.experience[0].startDate).toBe('2020');
    expect(view.experience[0].endDate).toBe('2022');
  });

  it('buildView joins skills inline with middle dot', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView(base);
    expect(view.skillsInline).toBe('Design: Figma, Sketch · Research');
  });

  it('buildView builds primary contact parts and social links', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView(base);
    expect(view.primaryContactParts.map((p) => p.emoji)).toEqual(['📍', '✉', '📞']);
    expect(view.primaryContactParts[1].href).toBe('mailto:ana@example.com');
    expect(view.socialLinks).toHaveLength(2);
    expect(view.socialLinks[0].display).toContain('linkedin.com/in/anasilva');
    expect(view.socialLinks[0].href).toMatch(/^https:\/\//);
  });

  it('buildView maps education with institution line', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView(base);
    expect(view.education[0].degree).toBe('Bacharelado em Design');
    expect(view.education[0].institution).toBe('USP');
    expect(view.education[0].location).toBe('São Paulo');
  });

  it('buildView maps certifications', () => {
    const strategy = new LinkedinStrategy();
    const view = strategy.buildView(base);
    expect(view.certifications[0]).toEqual({
      name: 'UX Cert',
      issuer: 'Org',
      date: '2023',
    });
  });
});
