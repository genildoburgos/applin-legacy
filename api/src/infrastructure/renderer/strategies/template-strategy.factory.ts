import { Injectable } from '@nestjs/common';
import type { ResumeTemplateId } from '../types/pdf-renderer.types';
import { HarvardStrategy } from './harvard.strategy';
import { ITemplateStrategy } from './interface/template-strategy.interface';

@Injectable()
export class TemplateStrategyFactory {
    constructor(private readonly harvardStrategy: HarvardStrategy) { }

    getStrategy(templateId: ResumeTemplateId): ITemplateStrategy {
        switch (templateId) {
            case 'harvard':
                return this.harvardStrategy;
            default:
                return this.harvardStrategy;
        }
    }
}
