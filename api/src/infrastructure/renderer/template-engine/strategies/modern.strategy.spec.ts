import { ModernStrategy } from './modern.strategy';
import { pdfLabelsForLanguage, type ResumeData } from '../../types/pdf-renderer.types';

function minimalResume(overrides: Partial<ResumeData> = {}): ResumeData {
    return {
        name: '  Carlos Oliveira  ',
        title: '  Full-Stack Developer  ',
        email: 'carlos@example.com',
        phone_e164: '+5511977770000',
        phone_display: '+55 11 97777-0000',
        location: 'São Paulo, BR',
        linkedin_url: 'linkedin.com/in/carlosoliveira',
        github_url: 'github.com/carlosoliveira',
        website_url: '',
        summary: 'Desenvolvedor full-stack com experiência em cloud.',
        skills: [
            { group: 'Frontend', items: ['React', 'Vue'] },
            { group: 'Backend', items: ['Node.js', 'Python'] },
            { group: '', items: ['Docker', 'AWS'] },
        ],
        projects: [],
        experience: [
            {
                role: 'Senior Developer',
                company: 'StartupX',
                date: '',
                location: 'Remote',
                startDate: 'Jun 2020',
                endDate: 'Presente',
                bullets: ['Led frontend migration'],
            },
        ],
        education: [
            {
                title: 'Engenharia de Software',
                institution: 'USP',
                subtitle: '',
                description: '',
                date: '',
                location: 'São Paulo',
                startDate: '2013',
                endDate: '2017',
            },
        ],
        languages: [{ name: 'Inglês', level: 'Fluente', note: '' }],
        certifications: [{ name: 'AWS Solutions Architect', issuer: 'Amazon', date: '2024' }],
        template_key: 'modern',
        lang: 'pt',
        htmlLang: 'pt',
        pdfLabels: pdfLabelsForLanguage('pt'),
        ...overrides,
    };
}

describe('ModernStrategy', () => {
    it('exposes templateId modern', () => {
        const strategy = new ModernStrategy();
        expect(strategy.templateId).toBe('modern');
    });

    it('buildView maps core fields and trims strings', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.name).toBe('Carlos Oliveira');
        expect(view.title).toBe('Full-Stack Developer');
        expect(view.htmlLang).toBe('pt');
        expect(view.summary).toBe('Desenvolvedor full-stack com experiência em cloud.');
        expect(view.labels.summary).toBe('Resumo');
    });

    it('buildView builds contact items with emojis', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.contactItems.length).toBeGreaterThan(0);
        const emojis = view.contactItems.map((c) => c.emoji);
        expect(emojis).toContain('✉');
        expect(emojis).toContain('📞');
        expect(emojis).toContain('📍');
        expect(emojis).toContain('🔗');
    });

    it('buildView flattens skills as individual badges (no group labels)', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.skillBadges).toEqual(['React', 'Vue', 'Node.js', 'Python', 'Docker', 'AWS']);
    });

    it('buildView splits experience date range when start/end are empty', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(
            minimalResume({
                experience: [
                    {
                        role: 'Dev',
                        company: 'Co',
                        date: '2018 — 2020',
                        location: '',
                        startDate: '',
                        endDate: '',
                        bullets: [],
                    },
                ],
            }),
        );
        expect(view.experience[0].startDate).toBe('2018');
        expect(view.experience[0].endDate).toBe('2020');
    });

    it('buildView maps education with institution', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.education[0].degree).toBe('Engenharia de Software');
        expect(view.education[0].institution).toBe('USP');
    });

    it('buildView maps certifications', () => {
        const strategy = new ModernStrategy();
        const view = strategy.buildView(minimalResume());
        expect(view.certifications[0]).toEqual({
            name: 'AWS Solutions Architect',
            issuer: 'Amazon',
            date: '2024',
        });
    });
});
