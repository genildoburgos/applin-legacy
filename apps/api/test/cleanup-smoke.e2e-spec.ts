import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { AdminAuthController } from '../src/core/auth/admin-auth.controller';
import { AdminAuthGuard } from '../src/core/auth/guard/admin-auth.guard';
import { BillingController } from '../src/core/billing/billing.controller';
import { BillingService } from '../src/core/billing/billing.service';
import { HealthController } from '../src/core/health/health.controller';
import { HealthService } from '../src/core/health/health.service';
import { MonitoringController } from '../src/core/monitoring/monitoring.controller';
import { MonitoringService } from '../src/core/monitoring/monitoring.service';
import { AnalysisService } from '../src/core/resumes/analysis.service';
import { ResumesController } from '../src/core/resumes/resumes.controller';
import { ResumesService } from '../src/core/resumes/resumes.service';
import { PdfRendererService } from '../src/infrastructure/renderer/services/pdf-renderer.service';
import { AiGatewayService } from '../src/infrastructure/ai/ai-gateway.service';
import { ResumeExtractionsService } from '../src/core/resumes/resume-extractions.service';

describe('SaaS to Micro-SaaS Cleanup Smoke (e2e)', () => {
  let app: INestApplication<App>;

  const jwtSecret = 'smoke-test-secret';
  const adminUsername = 'admin-smoke';
  const adminPassword = 'admin-smoke-pass';
  const adminPasswordHash = bcrypt.hashSync(adminPassword, 10);

  const monitoringServiceMock = {
    getSnapshot: jest.fn(() => ({
      system: {
        uptime: 10,
        cpuUsage: 1,
        cpuCores: 2,
        loadAvg: [0, 0, 0],
        memoryTotal: 100,
        memoryFree: 50,
        memoryUsed: 50,
        memoryUsedPercent: 50,
        processMemory: {
          rss: 10,
          heapTotal: 10,
          heapUsed: 5,
          heapUsedPercent: 50,
          external: 1,
        },
        platform: 'linux',
        arch: 'x64',
        nodeVersion: 'v22',
      },
      requests: {
        totalRequests: 1,
        statusCodes: { '200': 1 },
        avgResponseTime: 10,
        topEndpoints: [],
        requestsPerMinute: [1],
        minuteTimestamps: [Date.now()],
      },
    })),
  };

  const healthServiceMock = {
    getHealth: jest.fn(() => ({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: 'test',
    })),
    getAiHealth: jest.fn(() => ({
      status: 'ok',
      checkedAt: new Date().toISOString(),
    })),
  };

  const billingServiceMock = {
    createMicroSaasPreference: jest.fn().mockResolvedValue({
      initPoint: 'https://mp.example/checkout',
      preferenceId: 'pref-smoke-1',
      orderId: 'ord-smoke-1',
    }),
    getTransactionStatus: jest.fn().mockResolvedValue({ status: 'PENDING' }),
    handleWebhookNotification: jest.fn().mockResolvedValue({
      received: true,
      credited: false,
    }),
    processWebhookNotificationInBackground: jest.fn(),
    shouldSkipWebhookSignatureValidation: jest.fn().mockReturnValue(true),
    validateMercadoPagoWebhookSignature: jest.fn().mockReturnValue(true),
  };

  const resumesServiceMock = {
    generatePublicResumeFromFileOrText: jest.fn().mockResolvedValue({
      resumeId: 'resume-smoke-1',
      candidateId: 'candidate-smoke-1',
      analysis: null,
      warnings: [],
    }),
    updatePublicWithToken: jest.fn().mockResolvedValue({
      id: 'resume-smoke-1',
      candidateId: 'candidate-smoke-1',
      data: {},
      targetLanguage: 'pt',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
  };

  const pdfRendererServiceMock = {
    previewPublicHtmlFromResume: jest.fn().mockResolvedValue({
      resumeId: 'resume-smoke-1',
      templateId: 'minimalist',
      html: '<html></html>',
    }),
  };

  const analysisServiceMock = {};

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: jwtSecret,
          signOptions: { expiresIn: '8h' },
        }),
      ],
      controllers: [
        AdminAuthController,
        MonitoringController,
        HealthController,
        BillingController,
        ResumesController,
      ],
      providers: [
        AdminAuthGuard,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              const values: Record<string, string> = {
                JWT_SECRET: jwtSecret,
                JWT_EXPIRES_IN: '8h',
                ADMIN_USERNAME: adminUsername,
                ADMIN_PASSWORD_HASH: adminPasswordHash,
              };
              return values[key];
            },
          },
        },
        { provide: MonitoringService, useValue: monitoringServiceMock },
        { provide: HealthService, useValue: healthServiceMock },
        { provide: BillingService, useValue: billingServiceMock },
        { provide: ResumesService, useValue: resumesServiceMock },
        { provide: PdfRendererService, useValue: pdfRendererServiceMock },
        { provide: AnalysisService, useValue: analysisServiceMock },
        { provide: ResumeExtractionsService, useValue: {} },
        { provide: AiGatewayService, useValue: { getGatewayStatus: jest.fn(), runAccessDiagnostics: jest.fn() } },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('returns admin JWT token for valid credentials', async () => {
    const response = await request(app.getHttpServer())
      .post('/admin/auth/login')
      .send({ username: adminUsername, password: adminPassword })
      .expect(201);

    expect(response.body.access_token).toEqual(expect.any(String));
    expect(response.body.access_token.split('.')).toHaveLength(3);
  });

  it('returns 401 for admin endpoint without token', async () => {
    await request(app.getHttpServer()).get('/admin/monitoring').expect(401);
  });

  it('keeps public endpoints accessible without auth', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);

    await request(app.getHttpServer())
      .post('/billing/public-checkout')
      .send({ email: 'smoke@example.com', resumeId: 'resume-smoke-1' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/resumes/public/generate')
      .send({
        jobDescription: 'Backend engineer role',
        targetLanguage: 'pt',
        email: 'smoke@example.com',
        rawText: 'Sample CV content',
      })
      .expect(201);
  });

  it('ensures removed backend directories no longer exist', () => {
    const apiRoot = process.cwd();
    expect(existsSync(join(apiRoot, 'src/core/users'))).toBe(false);
    expect(existsSync(join(apiRoot, 'src/core/candidate-profiles'))).toBe(false);
    expect(existsSync(join(apiRoot, 'src/core/dashboard'))).toBe(false);
  });

  it('ensures backend package and env cleanup rules', () => {
    const apiRoot = process.cwd();
    const packageJson = JSON.parse(
      readFileSync(join(apiRoot, 'package.json'), 'utf8'),
    ) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    const deps = packageJson.dependencies ?? {};
    const devDeps = packageJson.devDependencies ?? {};

    expect(deps['@nestjs/passport']).toBeUndefined();
    expect(deps['passport']).toBeUndefined();
    expect(deps['passport-google-oauth20']).toBeUndefined();

    const envExample = readFileSync(join(apiRoot, '.env.example'), 'utf8');
    expect(envExample).toContain('ADMIN_USERNAME=');
    expect(envExample).toContain('ADMIN_PASSWORD_HASH=');

    expect(envExample).not.toContain('ALLOW_PUBLIC_REGISTRATION=');
    expect(envExample).not.toContain('ADMIN_REGISTRATION_SECRET=');
    expect(envExample).not.toContain('GOOGLE_CLIENT_ID=');
    expect(envExample).not.toContain('GOOGLE_CLIENT_SECRET=');
    expect(envExample).not.toContain('GOOGLE_CALLBACK_URL=');
    expect(envExample).not.toContain('GOOGLE_AUTH_SUCCESS_REDIRECT_URL=');
    expect(envExample).not.toContain('EMAIL_CONFIRMATION_TTL_SECONDS=');
    expect(envExample).not.toContain('TABLE_USERS=');

    expect(devDeps['@types/passport-google-oauth20']).toBeUndefined();
  });
});
