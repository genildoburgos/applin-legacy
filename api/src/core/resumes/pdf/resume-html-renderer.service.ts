import { Injectable } from '@nestjs/common';
import {
  ResumeData,
  ResumeEducation,
  ResumeExperience,
  ResumeLanguage,
  ResumeProject,
  ResumeSkillGroup,
} from './resume-pdf.types';

@Injectable()
export class ResumeHtmlRendererService {
  render(data: ResumeData): string {
    const subtitleBlock = data.title.trim()
      ? `<div class="subtitle">${this.escapeHtml(data.title)}</div>`
      : '';

    const summaryBlock =
      data.summary.trim().length > 0
        ? `<section class="section">
        <h2 class="section-title">Summary</h2>
        <p class="summary">${this.escapeHtml(data.summary)}</p>
      </section>`
        : '';

    const skillsBlock =
      data.skills.length > 0
        ? `<section class="section">
        <h2 class="section-title">Skills</h2>
        ${this.renderSkillsHtml(data.skills)}
      </section>`
        : '';

    const projectsBlock =
      data.projects.length > 0
        ? `<section class="section">
        <h2 class="section-title">Projects</h2>
        ${this.renderProjectsHtml(data.projects)}
      </section>`
        : '';

    const experienceBlock =
      data.experience.length > 0
        ? `<section class="section">
        <h2 class="section-title">Experience</h2>
        ${this.renderExperienceHtml(data.experience)}
      </section>`
        : '';

    const educationBlock =
      data.education.length > 0
        ? `<section class="section">
        <h2 class="section-title">Education</h2>
        ${this.renderEducationHtml(data.education)}
      </section>`
        : '';

    const languagesBlock =
      data.languages.length > 0
        ? `<section class="section">
        <h2 class="section-title">Languages</h2>
        ${this.renderLanguagesHtml(data.languages)}
      </section>`
        : '';

    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${this.escapeHtml(data.name)} - Resume</title>
    <style>${this.css()}</style>
  </head>
  <body>
    <div class="container">
      <header class="header">
        <h1>${this.escapeHtml(data.name)}</h1>
        ${subtitleBlock}
        <div class="contact">${this.renderContactHtml(data)}</div>
      </header>
      ${summaryBlock}
      ${skillsBlock}
      ${projectsBlock}
      ${experienceBlock}
      ${educationBlock}
      ${languagesBlock}
    </div>
  </body>
</html>`;
  }

  private renderBulletsHtml(bullets: string[]): string {
    return `<ul class="bullets">${bullets
      .map((bullet) => `<li>${this.escapeHtml(bullet)}</li>`)
      .join('')}</ul>`;
  }

  private renderSkillsHtml(skills: ResumeSkillGroup[]): string {
    return skills
      .map(
        (group) =>
          `<div class="item"><div class="item-title">${this.escapeHtml(group.group)}:</div> ${this.escapeHtml(group.items.join(', '))}</div>`,
      )
      .join('\n');
  }

  private renderProjectsHtml(projects: ResumeProject[]): string {
    return projects
      .map((project) => {
        const links = project.links
          .map(
            (link) =>
              `<li>${this.escapeHtml(link.label)}: <a href="${this.escapeAttr(link.url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(link.url)}</a></li>`,
          )
          .join('');

        return `
<div class="item">
  <div class="item-title">${this.escapeHtml(project.title)}</div>
  <div class="tech-line">Stack: ${this.escapeHtml(project.stack)}</div>
  ${this.renderBulletsHtml(project.bullets)}
  ${links ? `<ul class="bullets">${links}</ul>` : ''}
</div>`;
      })
      .join('\n');
  }

  private renderExperienceHtml(experiences: ResumeExperience[]): string {
    return experiences
      .map(
        (experience) => `
<div class="item">
  <div class="item-header">
    <div>
      <div class="item-title">${this.escapeHtml(experience.role)}</div>
      <div class="item-subtitle">${this.escapeHtml(experience.company)}</div>
    </div>
    <div class="item-date">${this.escapeHtml(experience.date)}</div>
  </div>
  ${this.renderBulletsHtml(experience.bullets)}
</div>`,
      )
      .join('\n');
  }

  private renderEducationHtml(education: ResumeEducation[]): string {
    return education
      .map(
        (item) => `
<div class="item">
  <div class="item-header">
    <div>
      <div class="item-title">${this.escapeHtml(item.title)}</div>
      <div class="item-subtitle">${this.escapeHtml(item.subtitle)}</div>
    </div>
    <div class="item-date">${this.escapeHtml(item.date)}</div>
  </div>
</div>`,
      )
      .join('\n');
  }

  private renderLanguagesHtml(languages: ResumeLanguage[]): string {
    return languages
      .map(
        (language) => `
<div class="item">
  <div class="item-header">
    <div class="item-title">${this.escapeHtml(language.name)} - ${this.escapeHtml(language.level)}</div>
    <div class="item-date">${this.escapeHtml(language.note)}</div>
  </div>
</div>`,
      )
      .join('\n');
  }

  private renderContactHtml(data: ResumeData): string {
    const parts: string[] = [];

    if (data.email) {
      parts.push(
        `<a href="mailto:${this.escapeAttr(data.email)}">${this.escapeHtml(data.email)}</a>`,
      );
    }
    if (data.phone_display && data.phone_e164) {
      parts.push(
        `<a href="tel:${this.escapeAttr(data.phone_e164)}">${this.escapeHtml(data.phone_display)}</a>`,
      );
    } else if (data.phone_display) {
      parts.push(this.escapeHtml(data.phone_display));
    }
    if (data.location) {
      parts.push(this.escapeHtml(data.location));
    }

    if (data.linkedin_url) {
      const text = data.linkedin_url.replace(/^https?:\/\//, '');
      parts.push(
        `<a href="${this.escapeAttr(data.linkedin_url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(text)}</a>`,
      );
    }
    if (data.github_url) {
      const text = data.github_url.replace(/^https?:\/\//, '');
      parts.push(
        `<a href="${this.escapeAttr(data.github_url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(text)}</a>`,
      );
    }
    if (data.website_url) {
      const text = data.website_url.replace(/^https?:\/\//, '');
      parts.push(
        `<a href="${this.escapeAttr(data.website_url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(text)}</a>`,
      );
    }

    return parts.join(' | ');
  }

  private escapeHtml(input: string): string {
    return input
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  private escapeAttr(input: string): string {
    return this.escapeHtml(input).replaceAll('`', '&#96;');
  }

  private css(): string {
    return `* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: Arial, sans-serif; font-size: 9pt; color: #111; line-height: 1.25; background: #fff; padding: 20px; }
.container { max-width: 8.5in; margin: auto; background: #fff; padding: 35px 45px; }
a { color: inherit; text-decoration: none; }
.header { text-align: center; border-bottom: 2px solid #000000; padding-bottom: 10px; margin-bottom: 14px; }
.header h1 { font-size: 24pt; font-weight: 700; letter-spacing: 2px; margin-bottom: 5px; }
.subtitle { font-size: 10pt; margin-bottom: 5px; }
.contact { font-size: 8.5pt; }
.section { margin-bottom: 17px; break-inside: auto; }
.section-title { font-size: 10.5pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #000; margin-bottom: 8px; padding-bottom: 4px; letter-spacing: 1px; width: 100%; }
.item { margin-bottom: 8px; break-inside: avoid; page-break-inside: avoid; }
.item-header { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
.item-title { font-weight: bold; font-size: 10pt; }
.item-subtitle { font-size: 9.5pt; }
.item-date { font-size: 9pt; font-style: italic; white-space: nowrap; }
.tech-line { font-size: 9pt; font-style: italic; margin-top: 1px; }
.bullets { list-style: disc; margin-top: 4px; margin-left: 18px; }
.bullets li { margin-bottom: 4px; }
@media print {
  body { margin: 0; padding: 0; background: #fff; }
  .container { max-width: none; padding: 0; margin: 0; }
  .header { padding-bottom: 6px; margin-bottom: 10px; }
  .header h1 { margin-bottom: 4px; }
  .subtitle { margin-bottom: 3px; }
  .contact { line-height: 1.2; }
  .section { margin-bottom: 11px; }
  .section-title { margin-bottom: 6px; padding-bottom: 3px; }
  .item { margin-bottom: 6px; }
  .item-header { gap: 8px; }
  .tech-line { margin-top: 0; }
  .bullets { margin-top: 3px; margin-left: 16px; }
  .bullets li { margin-bottom: 2px; }
  @page { size: A4; margin: 6mm -4mm 7mm -4mm; }
}`;
  }
}
