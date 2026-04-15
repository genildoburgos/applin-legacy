import { Injectable } from '@nestjs/common';
import type { ResumeTemplateId } from '../types/pdf-renderer.types';
import { HarvardStrategy } from './strategies/harvard.strategy';
import { LinkedinStrategy } from './strategies/linkedin.strategy';
import { MinimalistStrategy } from './strategies/minimalist.strategy';
import { MinimalistFreeStrategy } from './strategies/minimalist-free.strategy';
import { ModernStrategy } from './strategies/modern.strategy';
import { ProfessionalStrategy } from './strategies/professional.strategy';
import { ITemplateStrategy } from './template-strategy.interface';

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
