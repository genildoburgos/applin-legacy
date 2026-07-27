// MVP: SaaS para geração e otimização de currículos ATS-friendly com IA
import * as crypto from 'node:crypto';

// Polyfill para crypto.randomUUID() em ambientes onde não é global (ex: Node 18)
if (!globalThis.crypto) {
  (globalThis as any).crypto = crypto;
}

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { BadRequestException, Logger, ValidationError, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { HttpLoggingInterceptor } from './common/interceptors/http-logging.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  // Capture unhandled rejections and uncaught exceptions to prevent silent crashes and log details immediately
  process.on('unhandledRejection', (reason) => {
    Logger.error(
      `Unhandled Promise Rejection: ${reason instanceof Error ? reason.stack : String(reason)}`,
      'UnhandledRejection',
    );
  });

  process.on('uncaughtException', (error) => {
    Logger.error(
      `Uncaught Exception: ${error instanceof Error ? error.stack : String(error)}`,
      'UncaughtException',
    );
    // For uncaught exceptions, the process is in an undefined state. Exit cleanly so Docker can restart it.
    process.exit(1);
  });

  const app = await NestFactory.create(AppModule, { rawBody: true });
  
  // Habilita a confiança em proxies reversos (como Cloudflare) para resolução correta de req.ip
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.set('trust proxy', true);

  const nodeEnv = (process.env.NODE_ENV ?? 'development').toLowerCase();
  const isProduction = nodeEnv === 'production';
  const corsOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  app.use(helmet());
  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : false,
    credentials: true,
  });
  
  // Disable HTTP caching for Swagger UI and API responses
  app.use((req, res, next) => {
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });
    next();
  });

  app.use(new RequestIdMiddleware().use);
  app.useGlobalInterceptors(app.get(HttpLoggingInterceptor));
  app.useGlobalFilters(app.get(GlobalExceptionFilter));
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (validationErrors: ValidationError[]) => {
        const firstMessage = extractValidationMessages(validationErrors)[0];
        return new BadRequestException({
          errorCode: 'VALIDATION_ERROR',
          message: firstMessage ?? 'Validation failed',
        });
      },
    }),
  );
  const port = process.env.PORT ?? 3000;

  const config = new DocumentBuilder()
    .setTitle('Applin ATS Resume SaaS')
    .setDescription('API do MVP para geração e otimização de currículos ATS-friendly com IA. Permite upload, extração, revisão e geração de PDFs otimizados para sistemas de seleção automatizada.')
    .setVersion('1.0')
    .setContact(
      'Genildo Burgos',
      'https://github.com/genildoburgos',
      'gnldburgos@gmail.com',
    )
    .addTag('currículos')
    .addTag('ATS')
    .addTag('IA')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'JWT',
    )
    .build();

  if (!isProduction) {
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
    Logger.log(`Swagger habilitado em http://localhost:${port}/api`, 'Bootstrap');
  } else {
    Logger.log('Swagger desabilitado em produção', 'Bootstrap');
  }

  await app.listen(port);
  Logger.log(`Aplicação rodando na porta ${port} [${nodeEnv.toUpperCase()}]`, 'Bootstrap');
}

function extractValidationMessages(validationErrors: ValidationError[]): string[] {
  return validationErrors.flatMap((validationError) => {
    const constraints = validationError.constraints
      ? Object.values(validationError.constraints)
      : [];
    const nestedMessages = validationError.children
      ? extractValidationMessages(validationError.children)
      : [];
    return [...constraints, ...nestedMessages];
  });
}

void bootstrap();
