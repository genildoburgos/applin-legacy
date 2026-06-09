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

interface MinimalistProjectView {
    title: string;
    stack: string;
    bullets: string[];
    links: Array<{ label: string; url: string }>;
}

interface MinimalistExperienceView {
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    achievements: string[];
}

interface MinimalistEducationView {
    degree: string;
    institution: string;
    description: string;
    location: string;
    startDate: string;
    endDate: string;
}

interface MinimalistCertificationView {
    name: string;
    issuer: string;
    date: string;
}

interface MinimalistContactSegment {
    display: string;
    href?: string;
    openInNewTab?: boolean;
}

export interface MinimalistResumeView {
    htmlLang: string;
    name: string;
    title: string;
    labels: PdfSectionLabels;
    contactSegments: MinimalistContactSegment[];
    summary: string;
    experience: MinimalistExperienceView[];
    education: MinimalistEducationView[];
    certifications: MinimalistCertificationView[];
    skills: string[];
    projects: MinimalistProjectView[];
    languages: ResumeLanguage[];
}

@Injectable()
export class MinimalistStrategy implements ITemplateStrategy {
    readonly templateId: ResumeTemplateId = 'minimalist';

    buildView(data: ResumeData): MinimalistResumeView {
        return {
            htmlLang: data.htmlLang.trim() || 'pt',
            name: data.name.trim(),
            title: data.title.trim(),
            labels: data.pdfLabels,
            contactSegments: this.buildContactSegments(data),
            summary: data.summary.trim(),
            experience: this.mapExperience(data.experience),
            education: this.mapEducation(data.education),
            certifications: this.mapCertifications(data.certifications),
            skills: this.flattenSkills(data.skills),
            projects: this.mapProjects(data.projects),
            languages: data.languages,
        };
    }

    private buildContactSegments(data: ResumeData): MinimalistContactSegment[] {
        const segments: MinimalistContactSegment[] = [];
        const email = data.email.trim();
        if (email) {
            segments.push({ display: email, href: `mailto:${email}` });
        }
        const phoneDisplay = data.phone_display.trim();
        const phoneE164 = data.phone_e164.trim();
        if (phoneDisplay) {
            segments.push(
                phoneE164
                    ? { display: phoneDisplay, href: `tel:${phoneE164}` }
                    : { display: phoneDisplay },
            );
        } else if (phoneE164) {
            segments.push({ display: phoneE164, href: `tel:${phoneE164}` });
        }
        const location = data.location.trim();
        if (location) {
            segments.push({ display: location });
        }
        const linkedin = data.linkedin_url.trim();
        if (linkedin) {
            const href = this.ensureHttpUrl(linkedin);
            segments.push({
                display: data.linkedin_label?.trim() || this.resolveLinkedinDisplay(linkedin),
                href,
                openInNewTab: true,
            });
        }
        const github = data.github_url.trim();
        if (github) {
            const href = this.ensureHttpUrl(github);
            segments.push({
                display: data.github_label?.trim() || this.resolveGithubDisplay(github),
                href,
                openInNewTab: true,
            });
        }
        const website = data.website_url.trim();
        if (website) {
            const href = this.ensureHttpUrl(website);
            segments.push({
                display: data.website_label?.trim() || this.resolveWebsiteDisplay(website),
                href,
                openInNewTab: true,
            });
        }
        return segments;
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

    private mapExperience(items: ResumeExperience[]): MinimalistExperienceView[] {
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

    private mapEducation(items: ResumeEducation[]): MinimalistEducationView[] {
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
    ): MinimalistCertificationView[] {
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

    private mapProjects(projects: ResumeProject[]): MinimalistProjectView[] {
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

    private flattenSkills(skills: ResumeSkillGroup[]): string[] {
        const lines: string[] = [];
        for (const group of skills) {
            const label = group.group.trim();
            const items = group.items
                .map((item) => item.trim())
                .filter((item) => item.length > 0);
            if (items.length === 0) {
                continue;
            }
            if (!label) {
                lines.push(...items);
            } else {
                lines.push(`${label}: ${items.join(', ')}`);
            }
        }
        return lines;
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
