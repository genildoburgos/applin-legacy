// MVP: SaaS para geração e otimização de currículos ATS-friendly com IA
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Disable HTTP caching for Swagger UI and API responses
  app.use((req, res, next) => {
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });
    next();
  });
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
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

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(port);
}

void bootstrap();
