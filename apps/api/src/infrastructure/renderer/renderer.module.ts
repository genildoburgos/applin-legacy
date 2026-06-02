import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../../core/auth/auth.module';
import { ResumesModule } from '../../core/resumes/resumes.module';
import { AwsModule } from '../aws/s3/aws.module';
import { GotenbergPdfService } from './services/gotenberg-pdf.service';
import { PdfRendererService } from './services/pdf-renderer.service';
import { TemplateRendererService } from './services/template-renderer.service';
import { TemplateStrategyFactory } from './template-engine/template-strategy.factory';
import { HarvardStrategy } from './template-engine/strategies/harvard.strategy';
import { LinkedinStrategy } from './template-engine/strategies/linkedin.strategy';
import { MinimalistStrategy } from './template-engine/strategies/minimalist.strategy';
import { ModernStrategy } from './template-engine/strategies/modern.strategy';
import { ProfessionalStrategy } from './template-engine/strategies/professional.strategy';
import { ResumeParserService } from './services/resume-parser.service';
import { DocxGeneratorService } from './services/docx-generator.service';

@Module({
    imports: [
        AuthModule,
        forwardRef(() => ResumesModule),
        AwsModule,
    ],
    providers: [
        GotenbergPdfService,
        PdfRendererService,
        TemplateRendererService,
        TemplateStrategyFactory,
        HarvardStrategy,
        LinkedinStrategy,
        MinimalistStrategy,
        ModernStrategy,
        ProfessionalStrategy,
        ResumeParserService,
        DocxGeneratorService,
    ],
    exports: [PdfRendererService, ResumeParserService, GotenbergPdfService, TemplateRendererService, DocxGeneratorService],
})
export class RendererModule { }
