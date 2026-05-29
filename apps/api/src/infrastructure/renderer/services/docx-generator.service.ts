import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, BorderStyle } from 'docx';
import { ResumesService } from '../../../core/resumes/resumes.service';
import { CandidateProfilesService } from '../../../core/candidate-profiles/candidate-profiles.service';
import { S3Service } from '../../aws/s3/s3.service';
import { normalizeAtsResumeData } from '../../../common/shared/resume-data-normalize';

@Injectable()
export class DocxGeneratorService {
  private readonly logger = new Logger(DocxGeneratorService.name);

  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly s3Service: S3Service,
  ) {}

  async generateFromResume(resumeId: string, userId: string): Promise<string> {
    const resume = await this.resumesService.findOne(resumeId);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Perfil de candidato não encontrado.');
    }

    // Bypass candidate check for anonymous users in micro-saas
    const isAnon = resume.candidateId.startsWith('anon_');
    if (!isAnon && profile.userId !== userId) {
      throw new NotFoundException('Sem permissão para gerar o Word deste currículo.');
    }

    const data = normalizeAtsResumeData(resume.data as Record<string, unknown>);
    const lang = (data.lang as 'pt' | 'en' | 'es') || resume.targetLanguage || 'pt';

    const labelsMap = {
      en: {
        summary: 'Professional Summary',
        experience: 'Professional Experience',
        skills: 'Skills',
        projects: 'Projects',
        education: 'Education',
        certifications: 'Certifications',
        languages: 'Languages',
        general: 'General',
        technologies: 'Technologies',
      },
      pt: {
        summary: 'Resumo Profissional',
        experience: 'Experiência Profissional',
        skills: 'Habilidades',
        projects: 'Projetos',
        education: 'Formação Acadêmica',
        certifications: 'Certificações',
        languages: 'Idiomas',
        general: 'Geral',
        technologies: 'Tecnologias',
      },
      es: {
        summary: 'Resumen Profesional',
        experience: 'Experiencia Profesional',
        skills: 'Habilidades',
        projects: 'Proyectos',
        education: 'Formación Académica',
        certifications: 'Certificaciones',
        languages: 'Idiomas',
        general: 'General',
        technologies: 'Tecnologías',
      },
    };

    const labels = labelsMap[lang] || labelsMap.pt;
    
    // Extract fields
    const name = (data.name as string) || '';
    const title = (data.title as string) || '';
    const email = (data.email as string) || '';
    const phone = (data.phone_display as string) || (data.phone as string) || '';
    const location = (data.location as string) || '';
    const linkedin = (data.linkedin_url as string) || (data.linkedin as string) || '';
    const github = (data.github_url as string) || (data.github as string) || '';
    const website = (data.website_url as string) || (data.portfolio as string) || '';
    const summary = (data.summary as string) || '';
    
    const experiences = Array.isArray(data.experience) ? data.experience : [];
    const educations = Array.isArray(data.education) ? data.education : [];
    const skills = Array.isArray(data.skills) ? data.skills : [];
    const projects = Array.isArray(data.projects) ? data.projects : [];
    const languages = Array.isArray(data.languages) ? data.languages : [];
    const certifications = Array.isArray(data.certifications) ? data.certifications : [];

    // Build children array for the document section
    const children: any[] = [];

    // 1. Header (Name & Subtitle)
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({
            text: name,
            bold: true,
            size: 40, // 20pt
            font: 'Calibri',
          }),
        ],
      })
    );

    if (title) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 150 },
          children: [
            new TextRun({
              text: title.toUpperCase(),
              size: 24, // 12pt
              color: '555555',
              font: 'Calibri',
            }),
          ],
        })
      );
    }

    // 2. Contact details
    const contactParts: string[] = [];
    if (email) contactParts.push(email);
    if (phone) contactParts.push(phone);
    if (location) contactParts.push(location);
    if (linkedin) contactParts.push(`LinkedIn: ${linkedin}`);
    if (github) contactParts.push(`GitHub: ${github}`);
    if (website) contactParts.push(`Portfolio: ${website}`);

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            size: 19, // 9.5pt
            font: 'Calibri',
            color: '666666',
          }),
        ],
      })
    );

    // Helper to add sections
    const addSectionHeader = (titleText: string) => {
      children.push(
        new Paragraph({
          spacing: { before: 240, after: 120 },
          heading: HeadingLevel.HEADING_2,
          border: {
            bottom: {
              color: 'D99A00',
              space: 4,
              style: BorderStyle.SINGLE,
              size: 12,
            },
          },
          children: [
            new TextRun({
              text: titleText.toUpperCase(),
              bold: true,
              size: 24, // 12pt
              font: 'Calibri',
              color: '2D3748',
            }),
          ],
        })
      );
    };

    // 3. Summary / Objective
    if (summary) {
      addSectionHeader(labels.summary);
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          alignment: AlignmentType.JUSTIFIED,
          children: [
            new TextRun({
              text: summary,
              size: 21, // 10.5pt
              font: 'Calibri',
            }),
          ],
        })
      );
    }

    // 4. Professional Experience
    if (experiences.length > 0) {
      addSectionHeader(labels.experience);
      for (const exp of experiences) {
        const expRole = exp.role || exp.title || '';
        const expComp = exp.company || '';
        const expDate = exp.date || '';
        const expLoc = exp.location || '';
        const bullets = Array.isArray(exp.bullets) ? exp.bullets : [];

        // Role & Date row
        children.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [
              new TextRun({
                text: `${expRole} - ${expComp}`,
                bold: true,
                size: 21, // 10.5pt
                font: 'Calibri',
                color: '2D3748',
              }),
              new TextRun({
                text: expLoc ? ` (${expLoc})` : '',
                size: 21,
                font: 'Calibri',
                color: '718096',
              }),
            ],
          })
        );

        if (expDate) {
          children.push(
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({
                  text: expDate,
                  italics: true,
                  size: 19, // 9.5pt
                  font: 'Calibri',
                  color: '718096',
                }),
              ],
            })
          );
        }

        for (const bullet of bullets) {
          if (!bullet) continue;
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: bullet,
                  size: 21, // 10.5pt
                  font: 'Calibri',
                }),
              ],
            })
          );
        }
      }
    }

    // 5. Skills
    if (skills.length > 0) {
      addSectionHeader(labels.skills);
      for (const skillGroup of skills) {
        const groupName = skillGroup.group || labels.general;
        const items = Array.isArray(skillGroup.items) ? skillGroup.items : [];
        if (items.length === 0) continue;

        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: `${groupName}: `,
                bold: true,
                size: 21, // 10.5pt
                font: 'Calibri',
              }),
              new TextRun({
                text: items.join(', '),
                size: 21,
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }

    // 6. Projects
    if (projects.length > 0) {
      addSectionHeader(labels.projects);
      for (const proj of projects) {
        const titleText = proj.title || '';
        const stack = Array.isArray(proj.stack) ? proj.stack : [];
        const bullets = Array.isArray(proj.bullets) ? proj.bullets : [];

        children.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [
              new TextRun({
                text: titleText,
                bold: true,
                size: 21, // 10.5pt
                font: 'Calibri',
              }),
              new TextRun({
                text: stack.length > 0 ? ` (${labels.technologies}: ${stack.join(', ')})` : '',
                italics: true,
                size: 19, // 9.5pt
                font: 'Calibri',
                color: '718096',
              }),
            ],
          })
        );

        for (const bullet of bullets) {
          if (!bullet) continue;
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: bullet,
                  size: 21, // 10.5pt
                  font: 'Calibri',
                }),
              ],
            })
          );
        }
      }
    }

    // 7. Education
    if (educations.length > 0) {
      addSectionHeader(labels.education);
      for (const edu of educations) {
        const degree = edu.title || edu.degree || '';
        const inst = edu.institution || '';
        const dateRange = edu.date || '';
        const eduLoc = edu.location || '';
        const desc = edu.description || '';

        children.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [
              new TextRun({
                text: `${degree} - ${inst}`,
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
              new TextRun({
                text: eduLoc ? ` (${eduLoc})` : '',
                size: 21,
                font: 'Calibri',
                color: '718096',
              }),
            ],
          })
        );

        if (dateRange) {
          children.push(
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({
                  text: dateRange,
                  italics: true,
                  size: 19,
                  font: 'Calibri',
                  color: '718096',
                }),
              ],
            })
          );
        }

        if (desc) {
          children.push(
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({
                  text: desc,
                  size: 21,
                  font: 'Calibri',
                }),
              ],
            })
          );
        }
      }
    }

    // 8. Certifications
    if (certifications.length > 0) {
      addSectionHeader(labels.certifications);
      for (const cert of certifications) {
        const certName = cert.name || '';
        const issuer = cert.issuer || '';
        const certDate = cert.date || '';

        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: certName,
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
              new TextRun({
                text: issuer ? ` - ${issuer}` : '',
                size: 21,
                font: 'Calibri',
              }),
              new TextRun({
                text: certDate ? ` (${certDate})` : '',
                italics: true,
                size: 19,
                font: 'Calibri',
                color: '718096',
              }),
            ],
          })
        );
      }
    }

    // 9. Languages
    if (languages.length > 0) {
      addSectionHeader(labels.languages);
      for (const lang of languages) {
        const langName = lang.name || '';
        const level = lang.level || '';
        const note = lang.note || '';

        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: langName,
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
              new TextRun({
                text: level ? `: ${level}` : '',
                size: 21,
                font: 'Calibri',
              }),
              new TextRun({
                text: note ? ` (${note})` : '',
                italics: true,
                size: 19,
                font: 'Calibri',
                color: '718096',
              }),
            ],
          })
        );
      }
    }

    // Build the document
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440, // 1 inch
                bottom: 1440,
                left: 1440,
                right: 1440,
              },
            },
          },
          children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const key = `resumes/generated/${resume.candidateId}/${resume.id}/word.docx`;
    
    await this.s3Service.uploadBufferWithKey(buffer, key, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    await this.resumesService.attachGeneratedDocx(resume.id, { docxKey: key });

    return key;
  }
}
