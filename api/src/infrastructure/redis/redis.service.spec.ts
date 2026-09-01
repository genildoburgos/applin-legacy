import { RedisService } from './redis.service';

const mockRedisClient = {
  connect: jest.fn(),
  quit: jest.fn(),
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn(),
  ping: jest.fn(),
  on: jest.fn(),
  isOpen: false,
  isReady: false,
};

jest.mock('redis', () => ({
  createClient: jest.fn(() => mockRedisClient),
}));

describe('RedisService', () => {
  let service: RedisService;
  let config: { get: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRedisClient.isOpen = false;
    mockRedisClient.isReady = false;
    mockRedisClient.connect.mockResolvedValue(undefined);
    mockRedisClient.quit.mockResolvedValue('OK');
    mockRedisClient.set.mockResolvedValue('OK');
    mockRedisClient.del.mockResolvedValue(1);
    mockRedisClient.exists.mockResolvedValue(0);
    mockRedisClient.ping.mockResolvedValue('PONG');

    config = {
      get: jest.fn((key: string, fallback?: unknown) => {
        const values: Record<string, unknown> = {
          REDIS_ENABLED: 'true',
          REDIS_URL: 'redis://redis:6379/0',
          REDIS_KEY_PREFIX: 'test',
          REDIS_CONNECT_TIMEOUT_MS: 3000,
        };

        return values[key] ?? fallback;
      }),
    };

    service = new RedisService(config as never);
  });

  it('conecta ao Redis na inicialização', async () => {
    await service.onModuleInit();

    expect(mockRedisClient.connect).toHaveBeenCalledTimes(1);
  });

  it('continua disponível sem cache quando a conexão inicial falha', async () => {
    mockRedisClient.connect.mockRejectedValueOnce(new Error('connection refused'));

    await expect(service.onModuleInit()).resolves.toBeUndefined();
    await expect(service.get('key')).resolves.toBeNull();
  });

  it('usa prefixo e serializa valores com TTL', async () => {
    mockRedisClient.isReady = true;

    await service.set('user:1', { name: 'Genildo' }, 60);

    expect(mockRedisClient.set).toHaveBeenCalledWith(
      'test:user:1',
      JSON.stringify({ name: 'Genildo' }),
      { EX: 60 },
    );
  });

  it('desserializa o valor armazenado', async () => {
    mockRedisClient.isReady = true;
    mockRedisClient.get.mockResolvedValueOnce(JSON.stringify({ enabled: true }));

    await expect(service.get<{ enabled: boolean }>('feature')).resolves.toEqual({
      enabled: true,
    });
    expect(mockRedisClient.get).toHaveBeenCalledWith('test:feature');
  });

  it('retorna null quando a chave não existe', async () => {
    mockRedisClient.isReady = true;
    mockRedisClient.get.mockResolvedValueOnce(null);

    await expect(service.get('missing')).resolves.toBeNull();
  });

  it('não propaga falhas de leitura do cache', async () => {
    mockRedisClient.isReady = true;
    mockRedisClient.get.mockRejectedValueOnce(new Error('timeout'));

    await expect(service.get('key')).resolves.toBeNull();
  });

  it('remove uma chave prefixada e consulta existência', async () => {
    mockRedisClient.isReady = true;
    mockRedisClient.exists.mockResolvedValueOnce(1);

    await service.delete('session:1');
    await expect(service.exists('session:1')).resolves.toBe(true);

    expect(mockRedisClient.del).toHaveBeenCalledWith('test:session:1');
    expect(mockRedisClient.exists).toHaveBeenCalledWith('test:session:1');
  });

  it('mede a latência do ping', async () => {
    mockRedisClient.isReady = true;

    await expect(service.ping()).resolves.toEqual(expect.any(Number));
    expect(mockRedisClient.ping).toHaveBeenCalledTimes(1);
  });

  it('encerra o cliente durante o shutdown', async () => {
    mockRedisClient.isOpen = true;

    await service.onApplicationShutdown();

    expect(mockRedisClient.quit).toHaveBeenCalledTimes(1);
  });

  it('não conecta quando Redis está desabilitado', async () => {
    config.get.mockImplementation((key: string, fallback?: unknown) => {
      if (key === 'REDIS_ENABLED') return 'false';
      return fallback;
    });
    service = new RedisService(config as never);

    await service.onModuleInit();

    expect(mockRedisClient.connect).not.toHaveBeenCalled();
  });
});
