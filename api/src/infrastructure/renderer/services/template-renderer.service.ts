import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import Handlebars from 'handlebars';
import { join } from 'path';
import {
    ResumeData,
    SUPPORTED_RESUME_TEMPLATE_IDS,
    type ResumeTemplateId,
} from '../types/pdf-renderer.types';
import { TemplateStrategyFactory } from '../strategies/template-strategy.factory';

@Injectable()
export class TemplateRendererService {
    private compiledTemplates: Record<string, Handlebars.TemplateDelegate> = {};

    constructor(private readonly templateFactory: TemplateStrategyFactory) { }

    render(data: ResumeData, templateId: ResumeTemplateId = 'harvard'): string {
        const resolvedId = this.resolveTemplateId(templateId);
        const template = this.getCompiledTemplate(resolvedId);

        const strategy = this.templateFactory.getStrategy(resolvedId);
        const viewData = strategy.buildView(data);

        return template(viewData);
    }

    private getCompiledTemplate(templateId: ResumeTemplateId): Handlebars.TemplateDelegate {
        if (!this.compiledTemplates[templateId]) {
            const templatePath = join(__dirname, '..', 'templates', `${templateId}.template.html`);
            const source = readFileSync(templatePath, 'utf-8');
            this.compiledTemplates[templateId] = Handlebars.compile(source);
        }
        return this.compiledTemplates[templateId];
    }

    private resolveTemplateId(templateId: ResumeTemplateId): ResumeTemplateId {
        return SUPPORTED_RESUME_TEMPLATE_IDS.includes(templateId)
            ? templateId
            : 'harvard';
    }
}
