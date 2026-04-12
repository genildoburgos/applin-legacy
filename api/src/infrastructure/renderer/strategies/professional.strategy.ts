import { Injectable } from '@nestjs/common';
import { ResumeData, type ResumeTemplateId } from '../types/pdf-renderer.types';
import { HarvardStrategy } from './harvard.strategy';
import { ITemplateStrategy } from './interface/template-strategy.interface';

@Injectable()
export class ProfessionalStrategy implements ITemplateStrategy {
    readonly templateId: ResumeTemplateId = 'professional';

    constructor(private readonly harvardStrategy: HarvardStrategy) { }

    buildView(data: ResumeData): Record<string, unknown> {
        const view = this.harvardStrategy.buildView(data);
        const hasSidebar =
            view.skills.length > 0 ||
            view.certifications.length > 0 ||
            view.languages.length > 0;
        return {
            ...view,
            hasSidebar,
        };
    }
}
