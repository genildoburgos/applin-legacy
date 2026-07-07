import { TemplateRendererService } from '../template-renderer.service';
import { TemplateStrategyFactory } from '../../template-engine/template-strategy.factory';
import { HarvardStrategy } from '../../template-engine/strategies/harvard.strategy';
import { LinkedinStrategy } from '../../template-engine/strategies/linkedin.strategy';
import { MinimalistStrategy } from '../../template-engine/strategies/minimalist.strategy';
import { ModernStrategy } from '../../template-engine/strategies/modern.strategy';
import { ProfessionalStrategy } from '../../template-engine/strategies/professional.strategy';
import { pdfLabelsForLanguage, type ResumeData } from '../../types/pdf-renderer.types';

describe('TemplateRendererService', () => {
  const base: ResumeData = {
    name: 'Test User',
    title: 'Engineer',
    email: 't@example.com',
    phone_e164: '',
    phone_display: '',
    location: '',
    linkedin_url: '',
    github_url: '',
    website_url: '',
    summary: 'Short summary.',
    skills: [{ group: 'A', items: ['x'] }],
    projects: [],
    experience: [],
    education: [],
    languages: [],
    certifications: [],
    template_key: 'harvard',
    lang: 'en',
    htmlLang: 'en',
    pdfLabels: pdfLabelsForLanguage('en'),
    extra_links: [],
  };

  function createService(): TemplateRendererService {
    const harvardStrategy = new HarvardStrategy();
    const linkedinStrategy = new LinkedinStrategy();
    const professionalStrategy = new ProfessionalStrategy(harvardStrategy);
    const minimalistStrategy = new MinimalistStrategy();
    const modernStrategy = new ModernStrategy();
    const factory = new TemplateStrategyFactory(
      harvardStrategy,
      linkedinStrategy,
      professionalStrategy,
      minimalistStrategy,
      modernStrategy,
    );
    return new TemplateRendererService(factory);
  }

  it('does not render section headings when list sections are empty', () => {
    const service = createService();
    const html = service.render(base);
    expect(html).not.toContain('Projects</h2>');
    expect(html).not.toContain('Experience</h2>');
    expect(html).not.toContain('Education</h2>');
    expect(html).not.toContain('Languages</h2>');
    expect(html).not.toContain('Certifications</h2>');
    expect(html).toContain('Skills</h2>');
  });

  it('omits Summary block when summary is blank', () => {
    const service = createService();
    const html = service.render({ ...base, summary: '   ' });
    expect(html).not.toContain('Summary</h2>');
  });

  it('renders skills as list lines with group prefix', () => {
    const service = createService();
    const html = service.render({
      ...base,
      skills: [{ group: 'Programming', items: ['JavaScript', 'Node.js', 'SQL'] }],
    });

    expect(html).toContain('Programming: JavaScript, Node.js, SQL');
  });

  it('renders contact as a single line with pipes', () => {
    const service = createService();
    const html = service.render({
      ...base,
      email: 'dev@example.com',
      phone_display: '+55 11 99999-0000',
      phone_e164: '+5511999990000',
      location: 'Sao Paulo',
      linkedin_url: 'https://linkedin.com/in/dev',
    });

    expect(html).toContain('dev@example.com');
    expect(html).toContain(' | ');
    expect(html).toContain('linkedin.com/in/dev');
    expect(html).not.toContain('<br />');
  });

  it('uses ul/li for experience and project bullets', () => {
    const service = createService();
    const html = service.render({
      ...base,
      projects: [
        {
          title: 'Project One',
          stack: ['TypeScript', 'NestJS'],
          bullets: ['Delivered feature A', 'Improved latency'],
          links: [],
        },
      ],
      experience: [
        {
          role: 'Frontend Engineer',
          company: 'ACME',
          date: '2023 - 2025',
          location: '',
          startDate: '',
          endDate: '',
          bullets: ['Built UI', 'Improved DX'],
        },
      ],
    });

    expect(html).toContain('<ul class="bullet-list">');
    expect(html).toContain('<li>Delivered feature A</li>');
    expect(html).toContain('<li>Built UI</li>');
    expect(html).toContain('TypeScript, NestJS');
  });

  it('renders certifications section when present', () => {
    const service = createService();
    const html = service.render({
      ...base,
      certifications: [
        { name: 'AWS SAA', issuer: 'Amazon', date: '2024' },
      ],
    });
    expect(html).toContain('Certifications</h2>');
    expect(html).toContain('AWS SAA');
    expect(html).toContain('Amazon');
  });

  it('renders LinkedIn sidebar when skills or certifications exist', () => {
    const service = createService();
    const html = service.render({
      ...base,
      skills: [{ group: 'Backend', items: ['Node.js', 'NestJS'] }],
      certifications: [{ name: 'AWS SAA', issuer: 'Amazon', date: '2024' }],
    }, 'linkedin');

    expect(html).toContain('resume-grid--sidebar');
    expect(html).toContain('Skills</h2>');
    expect(html).toContain('Certifications</h2>');
  });

  it('sets html lang from ResumeData', () => {
    const service = createService();
    const html = service.render({ ...base, htmlLang: 'pt' });
    expect(html).toContain('<html lang="pt">');
  });
});
