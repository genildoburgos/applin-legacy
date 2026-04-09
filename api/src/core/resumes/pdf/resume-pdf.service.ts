import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { normalizeAtsResumeData } from '../../../ai/resume-data-normalize';
import { S3Service } from '../../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { ResumeEntity } from '../entities/resume.entity';
import { ResumesService } from '../resumes.service';
import { GotenbergPdfService } from './gotenberg-pdf.service';
import { ResumeHtmlRendererService } from './resume-html-renderer.service';
import {
  GeneratedResumePdfResult,
  ResumeData,
  ResumeEducation,
  ResumeExperience,
  ResumeLanguage,
  ResumeProject,
  ResumeProjectLink,
  ResumeSkillGroup,
} from './resume-pdf.types';

@Injectable()
export class ResumePdfService {
  private readonly logger = new Logger(ResumePdfService.name);

  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly rendererService: ResumeHtmlRendererService,
    private readonly gotenbergPdfService: GotenbergPdfService,
    private readonly s3Service: S3Service,
  ) {}

  async generateFromResume(
    resumeId: string,
    userId: string,
    expiresInSeconds?: number,
  ): Promise<GeneratedResumePdfResult> {
    const resume = await this.resumesService.findOne(resumeId);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException('Not allowed to generate PDF for this resume');
    }

    const resumeData = this.mapResumeData(resume);
    const html = this.rendererService.render(resumeData);
    const pdfBuffer = await this.gotenbergPdfService.generatePdfFromHtml(
      html,
      resume.candidateId,
    );

    const key = `resumes/generated/${resume.candidateId}/${resume.id}.pdf`;
    const upload = await this.s3Service.uploadBufferWithKey(
      pdfBuffer,
      key,
      'application/pdf',
    );

    await this.resumesService.attachGeneratedPdf(resume.id, upload.key);
    const downloadUrl = await this.s3Service.getPresignedDownloadUrl(
      upload.key,
      expiresInSeconds,
    );

    return {
      resumeId: resume.id,
      downloadUrl,
    };
  }

  private mapResumeData(resume: ResumeEntity): ResumeData {
    const data = normalizeAtsResumeData(
      resume.data as Record<string, unknown>,
    );
    const linkedinUrl =
      this.readString(data, 'linkedin_url') || this.readString(data, 'linkedin');
    const githubUrl =
      this.readString(data, 'github_url') || this.readString(data, 'github');
    const websiteUrl =
      this.readString(data, 'website_url') || this.readString(data, 'portfolio');
    const phoneDisplay =
      this.readString(data, 'phone_display') || this.readString(data, 'phone');
    return {
      name: this.readString(data, 'name'),
      title: this.readString(data, 'title'),
      email: this.readString(data, 'email'),
      phone_e164: this.readString(data, 'phone_e164'),
      phone_display: phoneDisplay,
      location: this.readString(data, 'location'),
      linkedin_url: linkedinUrl,
      github_url: githubUrl,
      website_url: websiteUrl,
      summary: this.readString(data, 'summary'),
      skills: this.readSkills(data),
      projects: this.readProjects(data),
      experience: this.readExperience(data),
      education: this.readEducation(data),
      languages: this.readLanguages(data),
    };
  }

  private readSkills(data: Record<string, unknown>): ResumeSkillGroup[] {
    const entries = this.readArray(data, 'skills');
    return entries.map((entry) => this.normalizeSkillEntry(entry));
  }

  private normalizeSkillEntry(entry: unknown): ResumeSkillGroup {
    if (typeof entry === 'string') {
      return this.skillGroupFromString(entry);
    }

    const objectEntry = this.readObjectValue(entry, 'skills[]');
    return {
      group: this.readString(objectEntry, 'group'),
      items: this.readStringArray(objectEntry, 'items'),
    };
  }

  private skillGroupFromString(line: string): ResumeSkillGroup {
    const trimmed = line.trim();
    if (!trimmed) {
      return { group: 'Skills', items: [] };
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      return { group: 'Skills', items: [trimmed] };
    }

    const group = trimmed.slice(0, colonIdx).trim() || 'Skills';
    const rest = trimmed.slice(colonIdx + 1).trim();
    const items = rest
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return { group, items };
  }

  private readProjects(data: Record<string, unknown>): ResumeProject[] {
    const entries = this.readArray(data, 'projects');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'projects[]');
      const technologies = this.readArray(objectEntry, 'technologies');
      const stackFromTech = technologies
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .join(', ');
      const stack =
        this.readString(objectEntry, 'stack') ||
        (stackFromTech.length > 0 ? stackFromTech : '');

      let bullets = this.readStringArray(objectEntry, 'bullets');
      if (bullets.length === 0) {
        const description = objectEntry['description'];
        if (typeof description === 'string' && description.trim().length > 0) {
          bullets = [description.trim()];
        }
      }

      return {
        title: this.readString(objectEntry, 'title'),
        stack,
        bullets,
        links: this.readLinks(objectEntry),
      };
    });
  }

  private readLinks(project: Record<string, unknown>): ResumeProjectLink[] {
    const entries = this.readArray(project, 'links');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'links[]');
      return {
        label: this.readString(objectEntry, 'label'),
        url: this.readString(objectEntry, 'url'),
      };
    });
  }

  private readExperience(data: Record<string, unknown>): ResumeExperience[] {
    const entries = this.readArray(data, 'experience');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'experience[]');
      const role =
        this.readString(objectEntry, 'role') ||
        this.readString(objectEntry, 'title');
      const company = this.readString(objectEntry, 'company');

      let bullets = this.readStringArray(objectEntry, 'bullets');
      if (bullets.length === 0) {
        const description = objectEntry['description'];
        if (Array.isArray(description)) {
          bullets = description
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter((item) => item.length > 0);
        } else if (typeof description === 'string' && description.trim().length > 0) {
          bullets = [description.trim()];
        }
      }

      let date = this.readString(objectEntry, 'date');
      if (!date) {
        const startDate = this.readString(objectEntry, 'start_date');
        const endDate = this.readString(objectEntry, 'end_date');
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      }

      return {
        role,
        company,
        date,
        bullets,
      };
    });
  }

  private readEducation(data: Record<string, unknown>): ResumeEducation[] {
    const entries = this.readArray(data, 'education');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'education[]');
      const title =
        this.readString(objectEntry, 'title') ||
        this.readString(objectEntry, 'degree');
      const subtitle =
        this.readString(objectEntry, 'subtitle') ||
        this.readString(objectEntry, 'institution');

      let date = this.readString(objectEntry, 'date');
      if (!date) {
        const startDate = this.readString(objectEntry, 'start_date');
        const endDate = this.readString(objectEntry, 'end_date');
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      }

      return {
        title,
        subtitle,
        date,
      };
    });
  }

  private readLanguages(data: Record<string, unknown>): ResumeLanguage[] {
    const entries = this.readArray(data, 'languages');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'languages[]');
      return {
        name: this.readString(objectEntry, 'name'),
        level: this.readString(objectEntry, 'level'),
        note: this.readString(objectEntry, 'note'),
      };
    });
  }

  private readString(
    source: Record<string, unknown>,
    key: string,
    fallback = '',
  ): string {
    const value = source[key];
    return typeof value === 'string' ? value : fallback;
  }

  private readArray(source: Record<string, unknown>, key: string): unknown[] {
    const value = source[key];
    return Array.isArray(value) ? value : [];
  }

  private readStringArray(
    source: Record<string, unknown>,
    key: string,
  ): string[] {
    const value = source[key];
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .map((item) => (typeof item === 'string' ? item : ''))
      .filter((item) => item.length > 0);
  }

  private readObjectValue(value: unknown, fieldName: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      this.logger.warn(
        JSON.stringify({
          field: fieldName,
          reason: 'expected_object_for_resume_section',
        }),
      );
      return {};
    }

    return value as Record<string, unknown>;
  }
}
