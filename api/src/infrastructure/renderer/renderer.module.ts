import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../../core/auth/auth.module';
import { ResumesModule } from '../../core/resumes/resumes.module';
import { CandidateProfilesModule } from '../../core/candidate-profiles/candidate-profiles.module';
import { UsersModule } from '../../core/users/users.module';
import { AwsModule } from '../aws/s3/aws.module';
import { GotenbergPdfService } from './services/gotenberg-pdf.service';
import { PdfRendererService } from './services/pdf-renderer.service';
import { TemplateRendererService } from './services/template-renderer.service';
import { TemplateStrategyFactory } from './template-engine/template-strategy.factory';
import { HarvardStrategy } from './template-engine/strategies/harvard.strategy';
import { LinkedinStrategy } from './template-engine/strategies/linkedin.strategy';
import { MinimalistStrategy } from './template-engine/strategies/minimalist.strategy';
import { MinimalistFreeStrategy } from './template-engine/strategies/minimalist-free.strategy';
import { ModernStrategy } from './template-engine/strategies/modern.strategy';
import { ProfessionalStrategy } from './template-engine/strategies/professional.strategy';
import { RendererController } from './renderer.controller';
import { ResumeParserService } from './services/resume-parser.service';

@Module({
    imports: [
        AuthModule,
        forwardRef(() => ResumesModule),
        forwardRef(() => CandidateProfilesModule),
        UsersModule,
        AwsModule,
    ],
    controllers: [RendererController],
    providers: [
        GotenbergPdfService,
        PdfRendererService,
        TemplateRendererService,
        TemplateStrategyFactory,
        HarvardStrategy,
        LinkedinStrategy,
        MinimalistStrategy,
        MinimalistFreeStrategy,
        ModernStrategy,
        ProfessionalStrategy,
        ResumeParserService,
    ],
    exports: [PdfRendererService, ResumeParserService, GotenbergPdfService],
})
export class RendererModule { }
