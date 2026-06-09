import { Injectable } from '@nestjs/common';
import {
    PdfSectionLabels,
    ResumeCertification,
    ResumeData,
    ResumeEducation,
    ResumeExperience,
    ResumeLanguage,
    ResumeProject,
    ResumeSkillGroup,
    type ResumeTemplateId,
} from '../../types/pdf-renderer.types';
import { ITemplateStrategy } from '../template-strategy.interface';

interface ModernProjectView {
    title: string;
    stack: string;
    bullets: string[];
    links: Array<{ label: string; url: string }>;
}

interface ModernExperienceView {
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    achievements: string[];
}

interface ModernEducationView {
    degree: string;
    institution: string;
    description: string;
    location: string;
    startDate: string;
    endDate: string;
}

interface ModernCertificationView {
    name: string;
    issuer: string;
    date: string;
}

interface ModernContactItem {
    emoji: string;
    text: string;
    href?: string;
    openInNewTab?: boolean;
}

export interface ModernResumeView {
    htmlLang: string;
    name: string;
    title: string;
    labels: PdfSectionLabels;
    contactItems: ModernContactItem[];
    summary: string;
    experience: ModernExperienceView[];
    education: ModernEducationView[];
    certifications: ModernCertificationView[];
    /** Flat list of individual skill strings for badge rendering. */
    skillBadges: string[];
    projects: ModernProjectView[];
    languages: ResumeLanguage[];
}

@Injectable()
export class ModernStrategy implements ITemplateStrategy {
    readonly templateId: ResumeTemplateId = 'modern';

    buildView(data: ResumeData): ModernResumeView {
        return {
            htmlLang: data.htmlLang.trim() || 'pt',
            name: data.name.trim(),
            title: data.title.trim(),
            labels: data.pdfLabels,
            contactItems: this.buildContactItems(data),
            summary: data.summary.trim(),
            experience: this.mapExperience(data.experience),
            education: this.mapEducation(data.education),
            certifications: this.mapCertifications(data.certifications),
            skillBadges: this.flattenSkillBadges(data.skills),
            projects: this.mapProjects(data.projects),
            languages: data.languages,
        };
    }

    private buildContactItems(data: ResumeData): ModernContactItem[] {
        const items: ModernContactItem[] = [];
        const email = data.email.trim();
        if (email) {
            items.push({ emoji: '✉', text: email, href: `mailto:${email}` });
        }
        const phoneDisplay = data.phone_display.trim();
        const phoneE164 = data.phone_e164.trim();
        if (phoneDisplay) {
            items.push(
                phoneE164
                    ? { emoji: '📞', text: phoneDisplay, href: `tel:${phoneE164}` }
                    : { emoji: '📞', text: phoneDisplay },
            );
        } else if (phoneE164) {
            items.push({ emoji: '📞', text: phoneE164, href: `tel:${phoneE164}` });
        }
        const location = data.location.trim();
        if (location) {
            items.push({ emoji: '📍', text: location });
        }
        const linkedin = data.linkedin_url.trim();
        if (linkedin) {
            const href = this.ensureHttpUrl(linkedin);
            items.push({
                emoji: '🔗',
                text: data.linkedin_label?.trim() || this.resolveLinkedinDisplay(linkedin),
                href,
                openInNewTab: true,
            });
        }
        const github = data.github_url.trim();
        if (github) {
            const href = this.ensureHttpUrl(github);
            items.push({
                emoji: '🔗',
                text: data.github_label?.trim() || this.resolveGithubDisplay(github),
                href,
                openInNewTab: true,
            });
        }
        const website = data.website_url.trim();
        if (website) {
            const href = this.ensureHttpUrl(website);
            items.push({
                emoji: '🔗',
                text: data.website_label?.trim() || this.resolveWebsiteDisplay(website),
                href,
                openInNewTab: true,
            });
        }
        return items;
    }

    private ensureHttpUrl(url: string): string {
        const t = url.trim();
        if (!t) {
            return t;
        }
        if (/^https?:\/\//i.test(t)) {
            return t;
        }
        return `https://${t}`;
    }

    private resolveLinkedinDisplay(url: string): string {
        const clean = url.replace(/^https?:\/\/(www\.)?/i, '');
        const match = clean.match(/linkedin\.com\/(in\/[^/?#]+)/i);
        return match ? match[1] : clean;
    }

    private resolveGithubDisplay(url: string): string {
        const noProto = url.replace(/^https?:\/\/(www\.)?github\.com\//i, '');
        const username = noProto.split('/')[0];
        if (username && !username.includes('.')) {
            return `github.com/${username}`;
        }
        return url.replace(/^https?:\/\/(www\.)?/i, '');
    }

    private resolveWebsiteDisplay(url: string): string {
        return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    }

    private mapExperience(items: ResumeExperience[]): ModernExperienceView[] {
        return items.map((item) => {
            let startDate = item.startDate.trim();
            let endDate = item.endDate.trim();
            if (!startDate && !endDate && item.date.trim()) {
                const split = this.splitDateRange(item.date);
                startDate = split.start;
                endDate = split.end;
            }
            return {
                role: item.role,
                company: item.company,
                location: item.location.trim(),
                startDate,
                endDate,
                achievements: item.bullets,
            };
        });
    }

    private mapEducation(items: ResumeEducation[]): ModernEducationView[] {
        return items.map((item) => {
            let startDate = item.startDate.trim();
            let endDate = item.endDate.trim();
            if (!startDate && !endDate && item.date.trim()) {
                const split = this.splitDateRange(item.date);
                startDate = split.start;
                endDate = split.end;
            }
            const { institution, description } = this.resolveEducationLines(item);
            return {
                degree: item.title,
                institution,
                description,
                location: item.location.trim(),
                startDate,
                endDate,
            };
        });
    }

    private mapCertifications(
        items: ResumeCertification[],
    ): ModernCertificationView[] {
        return items.map((item) => ({
            name: item.name,
            issuer: item.issuer,
            date: item.date,
        }));
    }

    private resolveEducationLines(item: ResumeEducation): {
        institution: string;
        description: string;
    } {
        const instField = item.institution.trim();
        const sub = item.subtitle.trim();
        const explicitDesc = item.description.trim();
        const sep = ' · ';

        if (instField) {
            let desc = explicitDesc;
            if (!desc && sub.includes(sep)) {
                desc = sub.slice(sub.indexOf(sep) + sep.length).trim();
            }
            return { institution: instField, description: desc };
        }

        if (explicitDesc && sub) {
            return { institution: sub, description: explicitDesc };
        }

        if (explicitDesc && !sub) {
            return { institution: '', description: explicitDesc };
        }

        if (!sub) {
            return { institution: '', description: '' };
        }

        if (sub.includes(sep)) {
            const idx = sub.indexOf(sep);
            return {
                institution: sub.slice(0, idx).trim(),
                description: sub.slice(idx + sep.length).trim(),
            };
        }

        const longSubtitleAsDescriptionOnly = 96;
        if (sub.length > longSubtitleAsDescriptionOnly) {
            return { institution: '', description: sub };
        }

        return { institution: sub, description: '' };
    }

    private mapProjects(projects: ResumeProject[]): ModernProjectView[] {
        return projects.map((project) => ({
            title: project.title,
            stack: project.stack.map((s) => s.trim()).filter((s) => s.length > 0).join(', '),
            bullets: project.bullets,
            links: project.links.map((link) => ({
                label: link.label,
                url: link.url,
            })),
        }));
    }

    /**
     * Flatten all skill groups into individual badges (strings).
     * Each item becomes a separate badge in the UI.
     */
    private flattenSkillBadges(skills: ResumeSkillGroup[]): string[] {
        const badges: string[] = [];
        for (const group of skills) {
            const items = group.items
                .map((item) => item.trim())
                .filter((item) => item.length > 0);
            badges.push(...items);
        }
        return badges;
    }

    private splitDateRange(date: string): { start: string; end: string } {
        const trimmed = date.trim();
        if (!trimmed) {
            return { start: '', end: '' };
        }
        const separators = [' — ', ' - ', ' – ', '–', '—'];
        for (const sep of separators) {
            const idx = trimmed.indexOf(sep);
            if (idx !== -1) {
                return {
                    start: trimmed.slice(0, idx).trim(),
                    end: trimmed.slice(idx + sep.length).trim(),
                };
            }
        }
        return { start: trimmed, end: '' };
    }
}
