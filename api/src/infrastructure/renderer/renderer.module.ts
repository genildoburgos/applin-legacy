import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../../core/auth/auth.module';
import { ResumesModule } from '../../core/resumes/resumes.module';
import { CandidateProfilesModule } from '../../core/candidate-profiles/candidate-profiles.module';
import { AwsModule } from '../aws/s3/aws.module';
import { GotenbergPdfService } from './gotenberg-pdf.service';
import { RendererController } from './renderer.controller';
import { PdfRendererService } from './pdf-renderer.service';
import { ResumeHtmlRendererService } from './resume-html-renderer.service';

@Module({
    imports: [
        AuthModule,
        forwardRef(() => ResumesModule),
        forwardRef(() => CandidateProfilesModule),
        AwsModule,
    ],
    controllers: [RendererController],
    providers: [
        GotenbergPdfService,
        PdfRendererService,
        ResumeHtmlRendererService,
    ],
    exports: [PdfRendererService],
})
export class RendererModule { }
