import { Injectable } from '@nestjs/common';
import type { ResumeTemplateId } from '../types/pdf-renderer.types';
import { HarvardStrategy } from './harvard.strategy';
import { LinkedinStrategy } from './linkedin.strategy';
import { ProfessionalStrategy } from './professional.strategy';
import { ITemplateStrategy } from './interface/template-strategy.interface';

@Injectable()
export class TemplateStrategyFactory {
    constructor(
        private readonly harvardStrategy: HarvardStrategy,
        private readonly linkedinStrategy: LinkedinStrategy,
        private readonly professionalStrategy: ProfessionalStrategy,
    ) { }

    getStrategy(templateId: ResumeTemplateId): ITemplateStrategy {
        switch (templateId) {
            case 'harvard':
                return this.harvardStrategy;
            case 'linkedin':
                return this.linkedinStrategy;
            case 'professional':
                return this.professionalStrategy;
            default:
                return this.harvardStrategy;
        }
    }
}
