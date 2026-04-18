import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { RequestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { AuthGuard } from '../src/core/auth/guard/auth.guard';
import { PdfRendererService } from '../src/infrastructure/renderer/services/pdf-renderer.service';
import { RenderResumePdfDto } from '../src/infrastructure/renderer/dto/render-resume-pdf.dto';
import { RendererController } from '../src/infrastructure/renderer/renderer.controller';

describe('Renderer Controller (e2e)', () => {
    let app: INestApplication<App>;

    const pdfRendererServiceMock = {
        generateFromResume: jest.fn(),
    };

    const authGuardMock = {
        canActivate: (context: {
            switchToHttp: () => { getRequest: () => { user?: { id: string } } };
        }): boolean => {
            const req = context.switchToHttp().getRequest();
            req.user = { id: 'user-e2e-1' };
            return true;
        },
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const moduleBuilder = Test.createTestingModule({
            controllers: [RendererController],
            providers: [
                { provide: PdfRendererService, useValue: pdfRendererServiceMock },
            ],
        }).overrideGuard(AuthGuard).useValue(authGuardMock);

        const moduleFixture: TestingModule = await moduleBuilder.compile();

        app = moduleFixture.createNestApplication();
        app.use(new RequestIdMiddleware().use);
        await app.init();
    });

    afterEach(async () => {
        if (app) {
            await app.close();
        }
    });

    it('POST /renderer/resume/:id/pdf - delegate rendering logic to PDF service and return correctly', async () => {
        pdfRendererServiceMock.generateFromResume.mockResolvedValue({
            resumeId: 'resume-500',
            status: 'ready',
            wasReused: false,
            templateId: 'linkedin',
            version: '1',
        });

        const dto: RenderResumePdfDto = {
            templateId: 'linkedin',
        };

        const response = await request(app.getHttpServer())
            .post('/renderer/resume/resume-500/pdf')
            .send(dto)
            .expect(201);

        expect(response.body).toEqual({
            resumeId: 'resume-500',
            status: 'ready',
            wasReused: false,
            templateId: 'linkedin',
            version: '1',
        });
        expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
            'resume-500',
            'user-e2e-1',
            'linkedin',
        );
    });
});
