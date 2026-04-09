import { ResumeHtmlRendererService } from './resume-html-renderer.service';
import type { ResumeData } from './resume-pdf.types';

describe('ResumeHtmlRendererService', () => {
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
  };

  it('does not render section headings when list sections are empty', () => {
    const service = new ResumeHtmlRendererService();
    const html = service.render(base);
    expect(html).not.toContain('>Projects<');
    expect(html).not.toContain('>Experience<');
    expect(html).not.toContain('>Education<');
    expect(html).not.toContain('>Languages<');
    expect(html).toContain('>Skills<');
  });

  it('omits Summary block when summary is blank', () => {
    const service = new ResumeHtmlRendererService();
    const html = service.render({ ...base, summary: '   ' });
    expect(html).not.toContain('>Summary<');
  });
});
