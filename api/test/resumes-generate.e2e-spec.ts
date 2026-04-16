import { HttpException, INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { RequestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { AuthGuard } from '../src/core/auth/guard/auth.guard';
import { CandidateProfilesService } from '../src/core/candidate-profiles/candidate-profiles.service';
import { GenerateResumeDto } from '../src/core/resumes/dto/generate-resume.dto';
import { ResumesController } from '../src/core/resumes/resumes.controller';
import { ResumesService } from '../src/core/resumes/resumes.service';

describe('Resumes Generate (e2e)', () => {
  let app: INestApplication<App>;

  const resumesServiceMock = {
    create: jest.fn(),
    createAtsResume: jest.fn(),
    findByCandidateId: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const candidateProfilesServiceMock = {
    getById: jest.fn(),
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
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000,
            limit: 120,
          },
        ]),
      ],
      controllers: [ResumesController],
      providers: [
        { provide: ResumesService, useValue: resumesServiceMock },
        {
          provide: CandidateProfilesService,
          useValue: candidateProfilesServiceMock,
        },
        {
          provide: APP_GUARD,
          useClass: ThrottlerGuard,
        },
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

  it('Cenário 1: sucesso com crédito disponível, retorna 201 e x-request-id', async () => {
    const responsePayload = {
      candidateId: 'candidate-1',
      resumeId: 'resume-1',
      warnings: [],
    };
    resumesServiceMock.createAtsResume.mockResolvedValue(responsePayload);

    const body: GenerateResumeDto = {
      candidateId: 'candidate-1',
      jobDescription: 'Backend Engineer',
      targetLanguage: 'pt',
    };

    const response = await request(app.getHttpServer())
      .post('/resumes/generate')
      .set('x-request-id', 'req-e2e-success-001')
      .send(body)
      .expect(201);

    expect(response.body).toEqual(responsePayload);
    expect(response.headers['x-request-id']).toBeDefined();
    expect(resumesServiceMock.createAtsResume).toHaveBeenCalledWith(
      'user-e2e-1',
      body,
      'req-e2e-success-001',
    );
  });

  it('Cenário 2: saldo insuficiente retorna 402 e INSUFFICIENT_CREDITS', async () => {
    resumesServiceMock.createAtsResume.mockRejectedValue(
      new HttpException(
        {
          code: 'INSUFFICIENT_CREDITS',
          message: 'Créditos insuficientes para gerar currículo.',
        },
        402,
      ),
    );

    const response = await request(app.getHttpServer())
      .post('/resumes/generate')
      .send({
        candidateId: 'candidate-1',
        jobDescription: 'Backend Engineer',
        targetLanguage: 'pt',
      } satisfies GenerateResumeDto)
      .expect(402);

    expect(response.body.code).toBe('INSUFFICIENT_CREDITS');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('Cenário 3: 4ª requisição em 1 minuto retorna 429 por usuário/IP', async () => {
    resumesServiceMock.createAtsResume.mockResolvedValue({
      candidateId: 'candidate-1',
      resumeId: 'resume-1',
      warnings: [],
    });

    const body: GenerateResumeDto = {
      candidateId: 'candidate-1',
      jobDescription: 'Backend Engineer',
      targetLanguage: 'pt',
    };

    await request(app.getHttpServer())
      .post('/resumes/generate')
      .send(body)
      .expect(201);

    await request(app.getHttpServer())
      .post('/resumes/generate')
      .send(body)
      .expect(201);

    await request(app.getHttpServer())
      .post('/resumes/generate')
      .send(body)
      .expect(201);

    const blocked = await request(app.getHttpServer())
      .post('/resumes/generate')
      .send(body)
      .expect(429);

    expect(blocked.body.message).toBeDefined();
    expect(resumesServiceMock.createAtsResume).toHaveBeenCalledTimes(3);
  });
});
