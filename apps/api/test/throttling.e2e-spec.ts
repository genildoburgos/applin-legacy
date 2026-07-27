import { Test, TestingModule } from '@nestjs/testing';
import { Controller, Get, Post, INestApplication } from '@nestjs/common';
import { ThrottlerModule, SkipThrottle, Throttle } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types';
import * as jwt from 'jsonwebtoken';
import { AppThrottlerGuard } from '../src/common/guards/app-throttler.guard';

@Controller('test-throttling')
class TestThrottlingController {
  @Get('public')
  publicRoute() {
    return { ok: true };
  }

  @Get('skipped')
  @SkipThrottle()
  skippedRoute() {
    return { ok: true };
  }

  @Post('custom')
  @Throttle({ default: { limit: 1, ttl: 60000 } })
  customRoute() {
    return { ok: true };
  }
}

describe('Throttling (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000,
            limit: 2, // 2 requests per minute global limit for testing
          },
        ]),
      ],
      controllers: [TestThrottlingController],
      providers: [
        {
          provide: APP_GUARD,
          useClass: AppThrottlerGuard,
        },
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

  it('allows requests within global limit and blocks subsequent with 429', async () => {
    // 1st request -> OK
    await request(app.getHttpServer()).get('/test-throttling/public').expect(200);
    // 2nd request -> OK
    await request(app.getHttpServer()).get('/test-throttling/public').expect(200);
    // 3rd request -> 429
    await request(app.getHttpServer()).get('/test-throttling/public').expect(429);
  });

  it('bypasses rate limiting for endpoints decorated with @SkipThrottle()', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer()).get('/test-throttling/skipped').expect(200);
    }
  });

  it('applies customized limits for endpoints decorated with @Throttle', async () => {
    // Limit is 1
    await request(app.getHttpServer()).post('/test-throttling/custom').expect(201);
    await request(app.getHttpServer()).post('/test-throttling/custom').expect(429);
  });

  it('separates throttler keys by IP using cf-connecting-ip or x-forwarded-for headers', async () => {
    // IP 1: first request -> OK, second request -> OK, third request -> 429
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('cf-connecting-ip', '1.1.1.1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('cf-connecting-ip', '1.1.1.1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('cf-connecting-ip', '1.1.1.1')
      .expect(429);

    // IP 2: first request -> OK (independent tracking)
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('cf-connecting-ip', '2.2.2.2')
      .expect(200);
  });

  it('separates throttler keys by x-forwarded-for (proxy list)', async () => {
    // IP 3: 2 requests OK, 3rd 429
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-forwarded-for', '3.3.3.3, 10.0.0.1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-forwarded-for', '3.3.3.3, 10.0.0.1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-forwarded-for', '3.3.3.3, 10.0.0.1')
      .expect(429);

    // IP 4: OK
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-forwarded-for', '4.4.4.4, 10.0.0.1')
      .expect(200);
  });

  it('separates throttler keys by authenticated User context using JWT Bearer token', async () => {
    const adminToken = jwt.sign({ sub: 'admin-test-user' }, 'secret-key');

    // Admin Token: 2 requests OK, 3rd 429
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(429);

    // IP/Public request still allowed because it has a separate tracking key
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .expect(200);
  });
});
