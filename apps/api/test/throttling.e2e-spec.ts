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

// Mock middleware to simulate authenticated guard attaching user or admin to req
const mockAuthMiddleware = (req: any, res: any, next: any) => {
  if (req.headers['x-mock-admin']) {
    req.adminUser = { username: req.headers['x-mock-admin'] };
  }
  if (req.headers['x-mock-user-id']) {
    req.user = { id: req.headers['x-mock-user-id'] };
  }
  next();
};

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
    app.use(mockAuthMiddleware);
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

  it('separates throttler keys by IP using cf-connecting-ip', async () => {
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

  it('does not alter tracker identity using fake/unvalidated JWT Bearer token on public routes', async () => {
    const token1 = jwt.sign({ sub: 'user-a' }, 'secret');
    const token2 = jwt.sign({ sub: 'user-b' }, 'secret');

    // Both should fall back to the same IP quota because JWT decoding is removed and unvalidated tokens are ignored.
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('Authorization', `Bearer ${token1}`)
      .expect(429);
  });

  it('separates throttler keys by authenticated admin user context and prefixes it', async () => {
    // Admin 1: 2 requests OK, 3rd 429
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-admin', 'admin-a')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-admin', 'admin-a')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-admin', 'admin-a')
      .expect(429);

    // Admin 2: OK
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-admin', 'admin-b')
      .expect(200);
  });

  it('separates throttler keys by authenticated standard user context and prefixes it', async () => {
    // User 1: 2 requests OK, 3rd 429
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-user-id', 'user-1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-user-id', 'user-1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-user-id', 'user-1')
      .expect(429);

    // User 2: OK
    await request(app.getHttpServer())
      .get('/test-throttling/public')
      .set('x-mock-user-id', 'user-2')
      .expect(200);
  });
});
