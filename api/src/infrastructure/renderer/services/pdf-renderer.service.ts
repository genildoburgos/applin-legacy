import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { createHash } from 'crypto';
import {
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';
import { S3Service } from '../../aws/s3/s3.service';
import {
  KitCandidateService,
  type ResumeSnapshotRecord,
} from '../../../core/services/service-candidate.service';
import { GotenbergPdfService } from './gotenberg-pdf.service';
import { TemplateRendererService } from './template-renderer.service';
import {
  GeneratedResumePdfRenderResult,
  ResumeCertification,
  ResumeData,
  ResumeEducation,
  ResumeExperience,
  ResumeExtraLink,
  ResumeLanguage,
  ResumeProject,
  ResumeProjectLink,
  ResumeSkillGroup,
  ResumeTargetLanguage,
  type ResumeTemplateId,
  SUPPORTED_RESUME_TEMPLATE_IDS,
  pdfLabelsForLanguage,
} from '../types/pdf-renderer.types';
import { resolveResumeTemplateId } from '../../../common/shared/resume-template';

@Injectable()
export class PdfRendererService {
  private readonly logger = new Logger(PdfRendererService.name);

  constructor(
    private readonly candidateService: KitCandidateService,
    private readonly rendererService: TemplateRendererService,
    private readonly gotenbergPdfService: GotenbergPdfService,
    private readonly s3Service: S3Service,
  ) { }

  async generateFromResume(
    resumeId: string,
    userId?: string,
    templateId?: ResumeTemplateId,
  ): Promise<GeneratedResumePdfRenderResult> {
    const resume = await this.candidateService.getResume(resumeId);

    const templateToRender = this.resolveTemplate(resume, templateId);
    const pdfVersion = this.resolvePdfVersion(resume);

    const resumeData = this.mapResumeData(resume);
    const html = this.rendererService.render(resumeData, templateToRender);
    const currentHash = createHash('sha256').update(html).digest('hex');

    if (this.isPdfUpToDate(resume, templateToRender, pdfVersion, currentHash)) {
      return {
        resumeId: resume.id,
        status: 'ready',
        wasReused: true,
        templateId: templateToRender,
        version: pdfVersion,
      };
    }

    let uploadKey: string;
    try {
      const pdfBuffer = await this.gotenbergPdfService.generatePdfFromHtml(
        html,
        resume.id,
      );

      const key = this.buildVersionedPdfKey(
        resume.id,
        templateToRender,
        pdfVersion,
      );
      const upload = await this.s3Service.uploadBufferWithKey(
        pdfBuffer,
        key,
        'application/pdf',
      );
      uploadKey = upload.key;
    } catch (error) {
      await this.safeMarkPdfAsFailed(resume.id);
      throw error;
    }

    await this.candidateService.attachGeneratedPdf(resume.id, {
      pdfKey: uploadKey,
      templateId: templateToRender,
      version: pdfVersion,
      pdfHash: currentHash,
    });

    await this.safeDeletePreviousPdf(resume.pdfKey, uploadKey);
    return {
      resumeId: resume.id,
      status: 'ready',
      wasReused: false,
      templateId: templateToRender,
      version: pdfVersion,
    };
  }

  /**
   * Renderiza um snapshot alternativo sem alterar o currículo canônico.
   * Usado para gerar a versão adaptada do currículo dentro de um kit.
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
    const templateToRender = templateId ?? resolveResumeTemplateId(
      typeof snapshot.template_key === 'string' ? snapshot.template_key : undefined,
      'harvard',
    );
    const html = this.rendererService.render(
      this.mapResumeDataFromSnapshot(snapshot, resume.targetLanguage),
      templateToRender,
    );
    const pdfBuffer = await this.gotenbergPdfService.generatePdfFromHtml(html, resume.id);
    const upload = await this.s3Service.uploadBufferWithKey(
      pdfBuffer,
      destinationKey,
      'application/pdf',
    );
    return upload.key;
  }

  async previewPublicHtmlFromResume(
    resumeId: string,
    templateId?: ResumeTemplateId,
    resumeDataOverride?: Record<string, unknown>,
  ): Promise<{ resumeId: string; templateId: ResumeTemplateId; html: string }> {
    const resume = await this.candidateService.getResume(resumeId);
    
    const templateToRender = this.resolveTemplate(resume, templateId);

    const snapshot = resumeDataOverride
      ? normalizeAtsResumeData(resumeDataOverride)
      : normalizeAtsResumeData(resume.data as Record<string, unknown>);

    const rendered = this.rendererService.render(
      this.mapResumeDataFromSnapshot(snapshot, resume.targetLanguage),
      templateToRender,
    );

    return {
      resumeId: resume.id,
      templateId: templateToRender,
      html: rendered,
    };
  }

  async previewHtmlFromResume(
    resumeId: string,
    userId?: string,
    templateId?: ResumeTemplateId,
    resumeDataOverride?: Record<string, unknown>,
  ): Promise<{ resumeId: string; templateId: ResumeTemplateId; html: string }> {
    const resume = await this.candidateService.getResume(resumeId);

    const templateToRender = this.resolveTemplate(resume, templateId);

    const snapshot = resumeDataOverride
      ? normalizeAtsResumeData(resumeDataOverride)
      : normalizeAtsResumeData(resume.data as Record<string, unknown>);
    const rendered = this.rendererService.render(
      this.mapResumeDataFromSnapshot(snapshot, resume.targetLanguage),
      templateToRender,
    );

    return {
      resumeId: resume.id,
      templateId: templateToRender,
      html: rendered,
    };
  }

  private mapResumeData(resume: ResumeSnapshotRecord): ResumeData {
    const data = normalizeAtsResumeData(resume.data as Record<string, unknown>);
    return this.mapResumeDataFromSnapshot(data, resume.targetLanguage);
  }

  private mapResumeDataFromSnapshot(
    data: Record<string, unknown>,
    targetLanguage: ResumeSnapshotRecord['targetLanguage'],
  ): ResumeData {
    const linkedinUrl =
      this.readString(data, 'linkedin_url') || this.readString(data, 'linkedin');
    const githubUrl =
      this.readString(data, 'github_url') || this.readString(data, 'github');
    const phoneDisplay =
      this.readString(data, 'phone_display') || this.readString(data, 'phone');
    const labelLang = this.resolveLabelLanguage(data, targetLanguage);
    return {
      name: this.readString(data, 'name'),
      title: this.readString(data, 'title'),
      email: this.readString(data, 'email'),
      phone_e164: this.readString(data, 'phone_e164'),
      phone_display: phoneDisplay,
      location: this.readString(data, 'location'),
      linkedin_url: linkedinUrl,
      linkedin_label: this.readString(data, 'linkedin_label') || undefined,
      github_url: githubUrl,
      github_label: this.readString(data, 'github_label') || undefined,
      extra_links: this.readExtraLinks(data),
      summary: this.readString(data, 'summary'),
      skills: this.readSkills(data),
      projects: this.readProjects(data),
      experience: this.readExperience(data),
      education: this.readEducation(data),
      languages: this.readLanguages(data),
      certifications: this.readCertifications(data),
      template_key: this.readString(data, 'template_key') || 'harvard',
      lang: labelLang,
      htmlLang: labelLang,
      pdfLabels: pdfLabelsForLanguage(labelLang),
    };
  }

  private resolveTemplate(
    resume: ResumeSnapshotRecord,
    requestedTemplate?: ResumeTemplateId,
  ): ResumeTemplateId {
    if (requestedTemplate) {
      return requestedTemplate;
    }
    const templateFromData = resume.data?.template_key as ResumeTemplateId | undefined;
    if (
      templateFromData &&
      (SUPPORTED_RESUME_TEMPLATE_IDS as readonly string[]).includes(templateFromData)
    ) {
      return templateFromData;
    }
    return resolveResumeTemplateId(undefined, 'harvard');
  }

  private resolvePdfVersion(resume: ResumeSnapshotRecord): string {
    if (
      typeof resume.contentVersion === 'number' &&
      Number.isFinite(resume.contentVersion) &&
      resume.contentVersion > 0
    ) {
      return String(Math.floor(resume.contentVersion));
    }
    return '1';
  }

  private isPdfUpToDate(
    resume: ResumeSnapshotRecord,
    templateId: ResumeTemplateId,
    version: string,
    currentHash?: string,
  ): boolean {
    if (!resume.pdfKey) {
      return false;
    }

    const legacyReady = resume.pdfStatus == null;
    const statusReady = resume.pdfStatus === 'ready' || legacyReady;

    // Se temos um hash atual, comparamos com o hash salvo.
    if (currentHash && resume.pdfHash) {
      return (
        statusReady &&
        resume.pdfTemplate === templateId &&
        resume.pdfHash === currentHash
      );
    }

    return (
      statusReady &&
      resume.pdfTemplate === templateId &&
      resume.pdfVersion === version
    );
  }

  private buildVersionedPdfKey(
    resumeId: string,
    templateId: ResumeTemplateId,
    version: string,
  ): string {
    return `resumes/generated/${resumeId}/${templateId}/v${version}.pdf`;
  }

  private async safeMarkPdfAsFailed(resumeId: string): Promise<void> {
    try {
      await this.candidateService.markPdfGenerationFailed(resumeId);
    } catch (error) {
      this.logger.error(
        `Falha ao atualizar status do PDF para failed (resumeId=${resumeId})`,
        error as Error,
      );
    }
  }

  private async safeDeletePreviousPdf(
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
        `Falha ao remover PDF antigo do S3 (key=${previousKey})`,
      );
    }
  }

  private resolveLabelLanguage(
    data: Record<string, unknown>,
    targetLanguage: ResumeSnapshotRecord['targetLanguage'],
  ): ResumeTargetLanguage {
    const fromDoc = this.readString(data, 'lang');
    if (fromDoc === 'pt' || fromDoc === 'en' || fromDoc === 'es') {
      return fromDoc;
    }
    if (targetLanguage === 'pt' || targetLanguage === 'en' || targetLanguage === 'es') {
      return targetLanguage;
    }
    return 'pt';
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

  private readStackStrings(entry: Record<string, unknown>): string[] {
    const raw = entry['stack'];
    if (Array.isArray(raw)) {
      return raw
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw
        .split(/[,;|]/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    const technologies = this.readArray(entry, 'technologies');
    return technologies
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  private readProjects(data: Record<string, unknown>): ResumeProject[] {
    const entries = this.readArray(data, 'projects');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'projects[]');
      const stack = this.readStackStrings(objectEntry);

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

  private readExtraLinks(data: Record<string, unknown>): ResumeExtraLink[] {
    const rawLinks = data['extra_links'];
    if (Array.isArray(rawLinks) && rawLinks.length > 0) {
      return rawLinks
        .filter((item) => typeof item === 'object' && item !== null && !Array.isArray(item))
        .map((item) => {
          const entry = item as Record<string, unknown>;
          const url = typeof entry['url'] === 'string' ? entry['url'].trim() : '';
          const label = typeof entry['label'] === 'string' ? entry['label'].trim() : '';
          return { url, label };
        })
        .filter((item) => item.url.length > 0);
    }
    // Migração automática de website_url legado
    const legacyUrl = this.readString(data, 'website_url') || this.readString(data, 'portfolio');
    if (legacyUrl) {
      const legacyLabel = this.readString(data, 'website_label') || '';
      return [{ url: legacyUrl, label: legacyLabel }];
    }
    return [];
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
      const location = this.readString(objectEntry, 'location');
      let startDate =
        this.readString(objectEntry, 'start_date') ||
        this.readString(objectEntry, 'startDate');
      let endDate =
        this.readString(objectEntry, 'end_date') ||
        this.readString(objectEntry, 'endDate');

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
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      } else if (!startDate && !endDate) {
        const split = this.splitDateRange(date);
        startDate = split.start;
        endDate = split.end;
      }

      return {
        role,
        company,
        date,
        location,
        startDate,
        endDate,
        bullets,
      };
    });
  }

  private readEducation(data: Record<string, unknown>): ResumeEducation[] {
    const entries = this.readArray(data, 'education');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'education[]');
      const title =
        this.readString(objectEntry, 'degree') ||
        this.readString(objectEntry, 'title');
      const institution = this.readString(objectEntry, 'institution');
      const subtitle = this.readString(objectEntry, 'subtitle');
      const location = this.readString(objectEntry, 'location');
      let startDate =
        this.readString(objectEntry, 'start_date') ||
        this.readString(objectEntry, 'startDate');
      let endDate =
        this.readString(objectEntry, 'end_date') ||
        this.readString(objectEntry, 'endDate');

      let date = this.readString(objectEntry, 'date');
      if (!date) {
        if (startDate || endDate) {
          date = `${startDate}${startDate && endDate ? ' — ' : ''}${endDate}`;
        }
      } else if (!startDate && !endDate) {
        const split = this.splitDateRange(date);
        startDate = split.start;
        endDate = split.end;
      }

      return {
        title,
        institution,
        subtitle,
        description: this.readString(objectEntry, 'description'),
        date,
        location,
        startDate,
        endDate,
      };
    });
  }

  private readCertifications(data: Record<string, unknown>): ResumeCertification[] {
    const entries = this.readArray(data, 'certifications');
    return entries.map((entry) => {
      const objectEntry = this.readObjectValue(entry, 'certifications[]');
      return {
        name: this.readString(objectEntry, 'name'),
        issuer: this.readString(objectEntry, 'issuer'),
        date: this.readString(objectEntry, 'date'),
      };
    });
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

