import { RedisThrottlerStorage } from './redis-throttler.storage';

describe('RedisThrottlerStorage', () => {
  const redis = {
    getTtl: jest.fn(),
    getNumber: jest.fn(),
    increment: jest.fn(),
    setIfAbsent: jest.fn(),
  };
  const fallback = { increment: jest.fn() };
  let storage: RedisThrottlerStorage;

  beforeEach(() => {
    jest.clearAllMocks();
    storage = new RedisThrottlerStorage(redis as never, fallback as never);
  });

  it('increments a distributed window and returns its TTL', async () => {
    redis.getTtl.mockResolvedValueOnce(null).mockResolvedValueOnce(59);
    redis.increment.mockResolvedValueOnce(1);

    await expect(storage.increment('route-key', 60000, 2, 60000, 'default')).resolves.toEqual({
      totalHits: 1,
      timeToExpire: 59,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
    expect(redis.increment).toHaveBeenCalledWith('throttler:default:route-key', 60);
    expect(fallback.increment).not.toHaveBeenCalled();
  });

  it('creates a temporary block after the limit is exceeded', async () => {
    redis.getTtl
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(60)
      .mockResolvedValueOnce(59);
    redis.increment.mockResolvedValueOnce(3);
    redis.setIfAbsent.mockResolvedValueOnce(true);

    await expect(storage.increment('route-key', 60000, 2, 30000, 'default')).resolves.toEqual({
      totalHits: 3,
      timeToExpire: 59,
      isBlocked: true,
      timeToBlockExpire: 60,
    });
    expect(redis.setIfAbsent).toHaveBeenCalledWith(
      'throttler:default:route-key:blocked',
      '1',
      30,
    );
  });

  it('falls back to the local throttler when Redis is unavailable', async () => {
    redis.getTtl.mockResolvedValueOnce(null);
    redis.increment.mockResolvedValueOnce(null);
    fallback.increment.mockResolvedValueOnce({
      totalHits: 1,
      timeToExpire: 60,
      isBlocked: false,
      timeToBlockExpire: 0,
    });

    await expect(storage.increment('route-key', 60000, 2, 60000, 'default')).resolves.toEqual({
      totalHits: 1,
      timeToExpire: 60,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
    expect(fallback.increment).toHaveBeenCalledWith('route-key', 60000, 2, 60000, 'default');
  });
});
