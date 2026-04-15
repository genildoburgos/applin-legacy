import { MinimalistStrategy } from './minimalist.strategy';
import { pdfLabelsForLanguage, type ResumeData } from '../../types/pdf-renderer.types';

function minimalResume(overrides: Partial<ResumeData> = {}): ResumeData {
    return {
        name: '  Maria Costa  ',
        title: '  Desenvolvedora Backend  ',
        email: 'maria@example.com',
        phone_e164: '+5521988880000',
        phone_display: '+55 21 98888-0000',
        location: 'Rio de Janeiro, BR',
        linkedin_url: 'linkedin.com/in/mariacosta',
        github_url: 'github.com/mariacosta',
        website_url: '',
        summary: 'Profissional experiente em backend.',
        skills: [
            { group: 'Backend', items: ['Node.js', 'Python'] },
            { group: '', items: ['Docker'] },
        ],
        projects: [],
        experience: [
            {
                role: 'Backend Engineer',
                company: 'TechCo',
                date: '',
                location: 'Remote',
                startDate: 'Mar 2021',
                endDate: 'Presente',
                bullets: ['Built microservices'],
            },
        ],
        education: [
            {
                title: 'Ciência da Computação',
                institution: 'UFRJ',
                subtitle: '',
                description: '',
                date: '',
                location: 'Rio de Janeiro',
                startDate: '2014',
                endDate: '2018',
            },
        ],
        languages: [{ name: 'Inglês', level: 'Fluente', note: '' }],
        certifications: [{ name: 'AWS SAA', issuer: 'Amazon', date: '2023' }],
        template_key: 'minimalist',
        lang: 'pt',
        htmlLang: 'pt',
        pdfLabels: pdfLabelsForLanguage('pt'),
        ...overrides,
    };
}

describe('MinimalistStrategy', () => {
    it('exposes templateId minimalist', () => {
        const strategy = new MinimalistStrategy();
        expect(strategy.templateId).toBe('minimalist');
    });

    it('buildView maps core fields and trims strings', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.name).toBe('Maria Costa');
        expect(view.title).toBe('Desenvolvedora Backend');
        expect(view.htmlLang).toBe('pt');
        expect(view.summary).toBe('Profissional experiente em backend.');
        expect(view.labels.summary).toBe('Resumo');
    });

    it('buildView builds contact segments with pipe separation', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.contactSegments.length).toBeGreaterThan(0);
        expect(view.contactSegments[0].display).toBe('maria@example.com');
        expect(view.contactSegments[0].href).toBe('mailto:maria@example.com');
    });

    it('buildView splits experience date range when start/end are empty', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(
            minimalResume({
                experience: [
                    {
                        role: 'Dev',
                        company: 'Co',
                        date: '2019 — 2021',
                        location: '',
                        startDate: '',
                        endDate: '',
                        bullets: [],
                    },
                ],
            }),
        );
        expect(view.experience[0].startDate).toBe('2019');
        expect(view.experience[0].endDate).toBe('2021');
    });

    it('buildView flattens skills as labeled lines', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.skills).toEqual(['Backend: Node.js, Python', 'Docker']);
    });

    it('buildView maps education with institution', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.education[0].degree).toBe('Ciência da Computação');
        expect(view.education[0].institution).toBe('UFRJ');
    });

    it('buildView maps certifications', () => {
        const strategy = new MinimalistStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.certifications[0]).toEqual({
            name: 'AWS SAA',
            issuer: 'Amazon',
            date: '2023',
        });
    });
});
