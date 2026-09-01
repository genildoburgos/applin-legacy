import { Injectable, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type ISectionOptions,
} from 'docx';
import { normalizeAtsResumeData } from '../../../common/shared/resume-data-normalize';
import { KitCandidateService, type ResumeSnapshotRecord } from '../../../core/services/service-candidate.service';
import { S3Service } from '../../aws/s3/s3.service';
import type { ResumeTemplateId } from '../types/pdf-renderer.types';

type DocxChild = Paragraph | Table;
type ResumeSnapshot = Record<string, unknown>;

interface DocxSectionLabels {
  summary: string;
  experience: string;
  skills: string;
  projects: string;
  education: string;
  certifications: string;
  languages: string;
  contact: string;
  general: string;
  technologies: string;
}

interface DocxTemplateTheme {
  templateId: ResumeTemplateId;
  accent: string;
  muted: string;
  headingColor: string;
  titleColor: string;
  contactColor: string;
  headerAlignment: (typeof AlignmentType)[keyof typeof AlignmentType];
  sidebarBackground?: string;
  headerBackground?: string;
  sectionBorderColor?: string;
}

const DOCX_LABELS: Record<'pt' | 'en' | 'es', DocxSectionLabels> = {
  en: {
    summary: 'Professional Summary',
    experience: 'Professional Experience',
    skills: 'Skills',
    projects: 'Projects',
    education: 'Education',
    certifications: 'Certifications',
    languages: 'Languages',
    contact: 'Contact',
    general: 'General',
    technologies: 'Technologies',
  },
  pt: {
    summary: 'Resumo Profissional',
    experience: 'Experiencia Profissional',
    skills: 'Habilidades',
    projects: 'Projetos',
    education: 'Formacao Academica',
    certifications: 'Certificacoes',
    languages: 'Idiomas',
    contact: 'Contato',
    general: 'Geral',
    technologies: 'Tecnologias',
  },
  es: {
    summary: 'Resumen Profesional',
    experience: 'Experiencia Profesional',
    skills: 'Habilidades',
    projects: 'Proyectos',
    education: 'Formacion Academica',
    certifications: 'Certificaciones',
    languages: 'Idiomas',
    contact: 'Contacto',
    general: 'General',
    technologies: 'Tecnologias',
  },
};

const DOCX_THEMES: Record<ResumeTemplateId, DocxTemplateTheme> = {
  harvard: {
    templateId: 'harvard',
    accent: 'D99A00',
    muted: '666666',
    headingColor: '2D3748',
    titleColor: '444444',
    contactColor: '666666',
    headerAlignment: AlignmentType.CENTER,
    sectionBorderColor: 'D99A00',
  },
  minimalist: {
    templateId: 'minimalist',
    accent: '333333',
    muted: '5B5B5B',
    headingColor: '1F1F1F',
    titleColor: '4A4A4A',
    contactColor: '5B5B5B',
    headerAlignment: AlignmentType.LEFT,
    sectionBorderColor: 'D0D0D0',
  },
  linkedin: {
    templateId: 'linkedin',
    accent: '0A66C2',
    muted: '4A5568',
    headingColor: '1A202C',
    titleColor: '0A66C2',
    contactColor: '1A365D',
    headerAlignment: AlignmentType.LEFT,
    sidebarBackground: 'EAF4FF',
    sectionBorderColor: '0A66C2',
  },
  professional: {
    templateId: 'professional',
    accent: '243B53',
    muted: '52606D',
    headingColor: '102A43',
    titleColor: '243B53',
    contactColor: '334E68',
    headerAlignment: AlignmentType.LEFT,
    sidebarBackground: 'F3F6F9',
    sectionBorderColor: '243B53',
  },
  modern: {
    templateId: 'modern',
    accent: '294A61',
    muted: '516D7B',
    headingColor: '1A3445',
    titleColor: 'FFFFFF',
    contactColor: 'D8E7F0',
    headerAlignment: AlignmentType.LEFT,
    headerBackground: '294A61',
    sidebarBackground: 'EEF4F7',
    sectionBorderColor: '294A61',
  },
};

@Injectable()
export class DocxGeneratorService {
  private readonly logger = new Logger(DocxGeneratorService.name);

  constructor(
    private readonly candidateService: KitCandidateService,
    private readonly s3Service: S3Service,
  ) {}

  async generateFromResume(
    resumeId: string,
    userId: string,
    templateId?: ResumeTemplateId,
  ): Promise<string> {
    const resume = await this.candidateService.getResume(resumeId);
    const snapshot = normalizeAtsResumeData(
      resume.data as Record<string, unknown>,
    );
    const templateToRender = this.resolveTemplateId(templateId, snapshot);
    const version = this.resolveDocxVersion(resume);
    const currentHash = this.buildDocxHash(snapshot, templateToRender, resume);

    if (this.isDocxUpToDate(resume, templateToRender, version, currentHash)) {
      return resume.docxKey as string;
    }

    let uploadKey: string;
    try {
      const doc = this.buildDocument(snapshot, templateToRender, resume);
      const buffer = await Packer.toBuffer(doc);
      const key = this.buildVersionedDocxKey(
        resume.id,
        templateToRender,
        version,
      );
      const upload = await this.s3Service.uploadBufferWithKey(
        buffer,
        key,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      );
      uploadKey = upload.key;
    } catch (error) {
      await this.safeMarkDocxAsFailed(resume.id);
      throw error;
    }

    await this.candidateService.attachGeneratedDocx(resume.id, {
      docxKey: uploadKey,
      templateId: templateToRender,
      version,
      docxHash: currentHash,
    });

    await this.safeDeletePreviousDocx(resume.docxKey, uploadKey);
    return uploadKey;
  }

  /**
   * Gera um DOCX a partir de um snapshot alternativo sem sobrescrever o
   * currículo canônico salvo para o candidato.
   */
  async generateFromResumeData(
    resumeId: string,
    resumeData: Record<string, unknown>,
    destinationKey: string,
    templateId?: ResumeTemplateId,
  ): Promise<string> {
    const resume = await this.candidateService.getResume(resumeId);
    const snapshot = normalizeAtsResumeData(resumeData, {
      preferredLang: resume.targetLanguage,
    });
    const templateToRender = this.resolveTemplateId(templateId, snapshot);
    const doc = this.buildDocument(snapshot, templateToRender, resume);
    const buffer = await Packer.toBuffer(doc);
    const upload = await this.s3Service.uploadBufferWithKey(
      buffer,
      destinationKey,
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    return upload.key;
  }

  private buildDocument(
    snapshot: ResumeSnapshot,
    templateId: ResumeTemplateId,
    resume: ResumeSnapshotRecord,
  ): Document {
    const lang = this.resolveLanguage(snapshot, resume.targetLanguage);
    const labels = DOCX_LABELS[lang];
    const theme = DOCX_THEMES[templateId];
    const section = this.buildSection(snapshot, templateId, labels, theme);

    return new Document({
      sections: [section],
    });
  }

  private buildSection(
    snapshot: ResumeSnapshot,
    templateId: ResumeTemplateId,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): ISectionOptions {
    const children =
      templateId === 'linkedin' || templateId === 'professional'
        ? this.buildTwoColumnChildren(snapshot, labels, theme)
        : templateId === 'modern'
          ? this.buildModernChildren(snapshot, labels, theme)
          : this.buildSingleColumnChildren(snapshot, labels, theme);

    return {
      properties: {
        page: {
          margin: {
            top: 1080,
            bottom: 1080,
            left: 1080,
            right: 1080,
          },
        },
      },
      children,
    };
  }

  private buildSingleColumnChildren(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const children: DocxChild[] = [];
    children.push(...this.buildHeader(snapshot, theme, false));
    children.push(...this.buildSummarySection(snapshot, labels, theme));
    children.push(...this.buildExperienceSection(snapshot, labels, theme));
    children.push(...this.buildSkillsSection(snapshot, labels, theme));
    children.push(...this.buildProjectsSection(snapshot, labels, theme));
    children.push(...this.buildEducationSection(snapshot, labels, theme));
    children.push(...this.buildCertificationsSection(snapshot, labels, theme));
    children.push(...this.buildLanguagesSection(snapshot, labels, theme));
    return children;
  }

  private buildTwoColumnChildren(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const mainChildren: DocxChild[] = [];
    mainChildren.push(...this.buildSummarySection(snapshot, labels, theme));
    mainChildren.push(...this.buildExperienceSection(snapshot, labels, theme));
    mainChildren.push(...this.buildProjectsSection(snapshot, labels, theme));
    mainChildren.push(...this.buildEducationSection(snapshot, labels, theme));

    const sidebarChildren: DocxChild[] = [];
    sidebarChildren.push(...this.buildSidebarContactSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildSkillsSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildCertificationsSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildLanguagesSection(snapshot, labels, theme));

    return [
      ...this.buildHeader(snapshot, theme, false),
      this.buildTwoColumnTable(mainChildren, sidebarChildren, theme),
    ];
  }

  private buildModernChildren(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const mainChildren: DocxChild[] = [];
    mainChildren.push(...this.buildExperienceSection(snapshot, labels, theme));
    mainChildren.push(...this.buildProjectsSection(snapshot, labels, theme));
    mainChildren.push(...this.buildEducationSection(snapshot, labels, theme));

    const sidebarChildren: DocxChild[] = [];
    sidebarChildren.push(...this.buildSummarySection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildSidebarContactSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildSkillsSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildCertificationsSection(snapshot, labels, theme));
    sidebarChildren.push(...this.buildLanguagesSection(snapshot, labels, theme));

    return [
      ...this.buildHeader(snapshot, theme, true),
      this.buildTwoColumnTable(mainChildren, sidebarChildren, theme),
    ];
  }

  private buildHeader(
    snapshot: ResumeSnapshot,
    theme: DocxTemplateTheme,
    emphasized: boolean,
  ): Paragraph[] {
    const name = this.readString(snapshot, 'name');
    const title = this.readString(snapshot, 'title');
    const contact = this.buildContactLines(snapshot).join('  |  ');
    const spacingAfter = emphasized ? 260 : 160;
    const children: Paragraph[] = [];

    children.push(
      new Paragraph({
        alignment: theme.headerAlignment,
        spacing: { before: 80, after: 120 },
        shading: theme.headerBackground
          ? {
              fill: theme.headerBackground,
              color: 'auto',
              type: ShadingType.CLEAR,
            }
          : undefined,
        children: [
          new TextRun({
            text: name,
            bold: true,
            size: emphasized ? 44 : 40,
            color: theme.titleColor,
            font: 'Calibri',
          }),
        ],
      }),
    );

    if (title) {
      children.push(
        new Paragraph({
          alignment: theme.headerAlignment,
          spacing: { after: 120 },
          shading: theme.headerBackground
            ? {
                fill: theme.headerBackground,
                color: 'auto',
                type: ShadingType.CLEAR,
              }
            : undefined,
          children: [
            new TextRun({
              text: title.toUpperCase(),
              size: 24,
              color: emphasized ? theme.contactColor : theme.titleColor,
              font: 'Calibri',
            }),
          ],
        }),
      );
    }

    if (contact) {
      children.push(
        new Paragraph({
          alignment: theme.headerAlignment,
          spacing: { after: spacingAfter },
          shading: theme.headerBackground
            ? {
                fill: theme.headerBackground,
                color: 'auto',
                type: ShadingType.CLEAR,
              }
            : undefined,
          children: [
            new TextRun({
              text: contact,
              size: 19,
              color: emphasized ? theme.contactColor : theme.muted,
              font: 'Calibri',
            }),
          ],
        }),
      );
    }

    return children;
  }

  private buildSummarySection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const summary = this.readString(snapshot, 'summary');
    if (!summary) {
      return [];
    }

    return [
      this.buildSectionHeader(labels.summary, theme),
      new Paragraph({
        spacing: { after: 120 },
        alignment: AlignmentType.JUSTIFIED,
        children: [
          new TextRun({
            text: summary,
            size: 21,
            font: 'Calibri',
          }),
        ],
      }),
    ];
  }

  private buildExperienceSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const experiences = this.readEntries(snapshot, 'experience');
    if (experiences.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.experience, theme)];

    for (const exp of experiences) {
      const role = this.readString(exp, 'role') || this.readString(exp, 'title');
      const company = this.readString(exp, 'company');
      const location = this.readString(exp, 'location');
      const dateRange = this.formatDateRange(exp);
      const bullets = this.readStringArray(exp, 'bullets');

      children.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({
              text: [role, company].filter(Boolean).join(' - '),
              bold: true,
              size: 21,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text: location ? ` (${location})` : '',
              size: 21,
              font: 'Calibri',
              color: theme.muted,
            }),
          ],
        }),
      );

      if (dateRange) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: dateRange,
                italics: true,
                size: 19,
                font: 'Calibri',
                color: theme.muted,
              }),
            ],
          }),
        );
      }

      for (const bullet of bullets) {
        children.push(this.buildBulletParagraph(bullet));
      }
    }

    return children;
  }

  private buildSkillsSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const skills = this.readEntries(snapshot, 'skills');
    if (skills.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.skills, theme)];

    for (const group of skills) {
      const groupName = this.readString(group, 'group') || labels.general;
      const items = this.readStringArray(group, 'items');
      if (items.length === 0) {
        continue;
      }

      children.push(
        new Paragraph({
          spacing: { after: 70 },
          children: [
            new TextRun({
              text: `${groupName}: `,
              bold: true,
              size: 20,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text: items.join(', '),
              size: 20,
              font: 'Calibri',
            }),
          ],
        }),
      );
    }

    return children;
  }

  private buildProjectsSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const projects = this.readEntries(snapshot, 'projects');
    if (projects.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.projects, theme)];

    for (const project of projects) {
      const title = this.readString(project, 'title');
      const stack = this.readStringArray(project, 'stack');
      const bullets = this.readStringArray(project, 'bullets');

      children.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({
              text: title,
              bold: true,
              size: 21,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text:
                stack.length > 0
                  ? ` (${labels.technologies}: ${stack.join(', ')})`
                  : '',
              italics: true,
              size: 19,
              font: 'Calibri',
              color: theme.muted,
            }),
          ],
        }),
      );

      for (const bullet of bullets) {
        children.push(this.buildBulletParagraph(bullet));
      }
    }

    return children;
  }

  private buildEducationSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const education = this.readEntries(snapshot, 'education');
    if (education.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.education, theme)];

    for (const item of education) {
      const degree = this.readString(item, 'degree') || this.readString(item, 'title');
      const institution = this.readString(item, 'institution');
      const location = this.readString(item, 'location');
      const description = this.readString(item, 'description');
      const dateRange = this.formatDateRange(item);

      children.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({
              text: [degree, institution].filter(Boolean).join(' - '),
              bold: true,
              size: 21,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text: location ? ` (${location})` : '',
              size: 21,
              font: 'Calibri',
              color: theme.muted,
            }),
          ],
        }),
      );

      if (dateRange) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: dateRange,
                italics: true,
                size: 19,
                font: 'Calibri',
                color: theme.muted,
              }),
            ],
          }),
        );
      }

      if (description) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: description,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
        );
      }
    }

    return children;
  }

  private buildCertificationsSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const certifications = this.readEntries(snapshot, 'certifications');
    if (certifications.length === 0) {
      return [];
    }

    const children: DocxChild[] = [
      this.buildSectionHeader(labels.certifications, theme),
    ];

    for (const cert of certifications) {
      const name = this.readString(cert, 'name');
      const issuer = this.readString(cert, 'issuer');
      const date = this.readString(cert, 'date');

      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: name,
              bold: true,
              size: 20,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text: issuer ? ` - ${issuer}` : '',
              size: 20,
              font: 'Calibri',
            }),
            new TextRun({
              text: date ? ` (${date})` : '',
              italics: true,
              size: 18,
              font: 'Calibri',
              color: theme.muted,
            }),
          ],
        }),
      );
    }

    return children;
  }

  private buildLanguagesSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const languages = this.readEntries(snapshot, 'languages');
    if (languages.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.languages, theme)];

    for (const language of languages) {
      const name = this.readString(language, 'name');
      const level = this.readString(language, 'level');
      const note = this.readString(language, 'note');

      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: name,
              bold: true,
              size: 20,
              font: 'Calibri',
              color: theme.headingColor,
            }),
            new TextRun({
              text: level ? `: ${level}` : '',
              size: 20,
              font: 'Calibri',
            }),
            new TextRun({
              text: note ? ` (${note})` : '',
              italics: true,
              size: 18,
              font: 'Calibri',
              color: theme.muted,
            }),
          ],
        }),
      );
    }

    return children;
  }

  private buildSidebarContactSection(
    snapshot: ResumeSnapshot,
    labels: DocxSectionLabels,
    theme: DocxTemplateTheme,
  ): DocxChild[] {
    const contactLines = this.buildContactLines(snapshot);
    if (contactLines.length === 0) {
      return [];
    }

    const children: DocxChild[] = [this.buildSectionHeader(labels.contact, theme)];
    for (const line of contactLines) {
      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: line,
              size: 19,
              font: 'Calibri',
              color: theme.contactColor,
            }),
          ],
        }),
      );
    }
    return children;
  }

  private buildTwoColumnTable(
    mainChildren: DocxChild[],
    sidebarChildren: DocxChild[],
    theme: DocxTemplateTheme,
  ): Table {
    return new Table({
      width: {
        size: 100,
        type: WidthType.PERCENTAGE,
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 68, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.TOP,
              margins: {
                top: 40,
                bottom: 40,
                left: 0,
                right: 160,
              },
              borders: this.noBorders(),
              children: this.ensureCellChildren(mainChildren),
            }),
            new TableCell({
              width: { size: 32, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.TOP,
              margins: {
                top: 120,
                bottom: 120,
                left: 160,
                right: 160,
              },
              borders: this.noBorders(),
              shading: theme.sidebarBackground
                ? {
                    fill: theme.sidebarBackground,
                    color: 'auto',
                    type: ShadingType.CLEAR,
                  }
                : undefined,
              children: this.ensureCellChildren(sidebarChildren),
            }),
          ],
        }),
      ],
    });
  }

  private buildSectionHeader(
    titleText: string,
    theme: DocxTemplateTheme,
  ): Paragraph {
    return new Paragraph({
      spacing: { before: 200, after: 90 },
      heading: HeadingLevel.HEADING_2,
      border: theme.sectionBorderColor
        ? {
            bottom: {
              color: theme.sectionBorderColor,
              space: 4,
              style: BorderStyle.SINGLE,
              size: 10,
            },
          }
        : undefined,
      children: [
        new TextRun({
          text: titleText.toUpperCase(),
          bold: true,
          size: 22,
          font: 'Calibri',
          color: theme.headingColor,
        }),
      ],
    });
  }

  private buildBulletParagraph(text: string): Paragraph {
    return new Paragraph({
      bullet: { level: 0 },
      spacing: { after: 35 },
      children: [
        new TextRun({
          text,
          size: 20,
          font: 'Calibri',
        }),
      ],
    });
  }

  private buildContactLines(snapshot: ResumeSnapshot): string[] {
    const email = this.readString(snapshot, 'email');
    const phone =
      this.readString(snapshot, 'phone_display') || this.readString(snapshot, 'phone');
    const location = this.readString(snapshot, 'location');
    const linkedin =
      this.readString(snapshot, 'linkedin_url') || this.readString(snapshot, 'linkedin');
    const github =
      this.readString(snapshot, 'github_url') || this.readString(snapshot, 'github');
    const website =
      this.readString(snapshot, 'website_url') || this.readString(snapshot, 'portfolio');

    const lines: string[] = [];
    if (email) {
      lines.push(email);
    }
    if (phone) {
      lines.push(phone);
    }
    if (location) {
      lines.push(location);
    }
    if (linkedin) {
      lines.push(`LinkedIn: ${linkedin}`);
    }
    if (github) {
      lines.push(`GitHub: ${github}`);
    }
    if (website) {
      lines.push(`Portfolio: ${website}`);
    }
    return lines;
  }

  private ensureCellChildren(children: DocxChild[]): DocxChild[] {
    return children.length > 0 ? children : [new Paragraph('')];
  }

  private noBorders() {
    return {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    };
  }

  private buildDocxHash(
    snapshot: ResumeSnapshot,
    templateId: ResumeTemplateId,
    resume: ResumeSnapshotRecord,
  ): string {
    return createHash('sha256')
      .update(
        JSON.stringify({
          templateId,
          targetLanguage: resume.targetLanguage ?? 'pt',
          snapshot,
        }),
      )
      .digest('hex');
  }

  private resolveTemplateId(
    _requestedTemplate: ResumeTemplateId | undefined,
    _snapshot: ResumeSnapshot,
  ): ResumeTemplateId {
    // Força o modelo 'harvard' (simples, single-column) para todos os DOCX
    // para evitar problemas de layout de colunas em leitores de texto (como quebras em modelos como 'linkedin')
    return 'harvard';
  }

  private resolveDocxVersion(resume: ResumeSnapshotRecord): string {
    if (
      typeof resume.contentVersion === 'number' &&
      Number.isFinite(resume.contentVersion) &&
      resume.contentVersion > 0
    ) {
      return String(Math.floor(resume.contentVersion));
    }

    return '1';
  }

  private isDocxUpToDate(
    resume: ResumeSnapshotRecord,
    templateId: ResumeTemplateId,
    version: string,
    currentHash: string,
  ): boolean {
    if (!resume.docxKey) {
      return false;
    }

    const legacyReady = resume.docxStatus == null;
    const statusReady = resume.docxStatus === 'ready' || legacyReady;

    if (resume.docxHash) {
      return (
        statusReady &&
        resume.docxTemplate === templateId &&
        resume.docxHash === currentHash
      );
    }

    return (
      statusReady &&
      resume.docxTemplate === templateId &&
      resume.docxVersion === version
    );
  }

  private buildVersionedDocxKey(
    resumeId: string,
    templateId: ResumeTemplateId,
    version: string,
  ): string {
    return `resumes/generated/${resumeId}/${templateId}/v${version}.docx`;
  }

  private async safeDeletePreviousDocx(
    previousKey: string | undefined,
    currentKey: string,
  ): Promise<void> {
    if (!previousKey || previousKey === currentKey) {
      return;
    }

    try {
      await this.s3Service.deleteFile(previousKey);
    } catch {
      this.logger.warn(
        `Falha ao excluir DOCX antigo do S3 (key=${previousKey}).`,
      );
    }
  }

  private async safeMarkDocxAsFailed(resumeId: string): Promise<void> {
    try {
      await this.candidateService.markDocxGenerationFailed(resumeId);
    } catch (error) {
      this.logger.error(
        `Falha ao atualizar status do DOCX para failed (resumeId=${resumeId})`,
        error as Error,
      );
    }
  }

  private resolveLanguage(
    snapshot: ResumeSnapshot,
    targetLanguage: ResumeSnapshotRecord['targetLanguage'],
  ): 'pt' | 'en' | 'es' {
    const lang = this.readString(snapshot, 'lang');
    if (lang === 'pt' || lang === 'en' || lang === 'es') {
      return lang;
    }

    if (
      targetLanguage === 'pt' ||
      targetLanguage === 'en' ||
      targetLanguage === 'es'
    ) {
      return targetLanguage;
    }

    return 'pt';
  }

  private formatDateRange(entry: Record<string, unknown>): string {
    const date = this.readString(entry, 'date');
    if (date) {
      return date;
    }

    const start =
      this.readString(entry, 'start_date') || this.readString(entry, 'startDate');
    const end =
      this.readString(entry, 'end_date') || this.readString(entry, 'endDate');

    if (start && end) {
      return `${start} - ${end}`;
    }
    return start || end;
  }

  private readEntries(
    source: ResumeSnapshot,
    key: string,
  ): Record<string, unknown>[] {
    const value = source[key];
    if (!Array.isArray(value)) {
      return [];
    }

    return value.filter(
      (entry): entry is Record<string, unknown> =>
        typeof entry === 'object' && entry !== null && !Array.isArray(entry),
    );
  }

  private readStringArray(source: Record<string, unknown>, key: string): string[] {
    const value = source[key];
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  private readString(source: Record<string, unknown>, key: string): string {
    const value = source[key];
    return typeof value === 'string' ? value.trim() : '';
  }
}
