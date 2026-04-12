import { Injectable } from '@nestjs/common';
import type { ResumeTemplateId } from '../types/pdf-renderer.types';
import { HarvardStrategy } from './harvard.strategy';
import { LinkedinStrategy } from './linkedin.strategy';
import { MinimalistStrategy } from './minimalist.strategy';
import { MinimalistFreeStrategy } from './minimalist-free.strategy';
import { ModernStrategy } from './modern.strategy';
import { ProfessionalStrategy } from './professional.strategy';
import { ITemplateStrategy } from './interface/template-strategy.interface';

@Injectable()
export class TemplateStrategyFactory {
    constructor(
        private readonly harvardStrategy: HarvardStrategy,
        private readonly linkedinStrategy: LinkedinStrategy,
        private readonly professionalStrategy: ProfessionalStrategy,
        private readonly minimalistStrategy: MinimalistStrategy,
        private readonly minimalistFreeStrategy: MinimalistFreeStrategy,
        private readonly modernStrategy: ModernStrategy,
    ) { }

    getStrategy(templateId: ResumeTemplateId): ITemplateStrategy {
        switch (templateId) {
            case 'harvard':
                return this.harvardStrategy;
            case 'linkedin':
                return this.linkedinStrategy;
            case 'professional':
                return this.professionalStrategy;
            case 'minimalist':
                return this.minimalistStrategy;
            case 'minimalist-free':
                return this.minimalistFreeStrategy;
            case 'modern':
                return this.modernStrategy;
            default:
                return this.harvardStrategy;
        }
    }
}
