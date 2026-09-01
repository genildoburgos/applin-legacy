import {
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);
  private readonly enabled: boolean;
  private readonly prefix: string;
  private readonly client: RedisClientType;

  constructor(private readonly config: ConfigService) {
    this.enabled = this.config.get('REDIS_ENABLED', 'true') === 'true';
    this.prefix = this.config.get('REDIS_KEY_PREFIX', 'applin');

    this.client = createClient({
      url: this.config.get<string>('REDIS_URL', 'redis://localhost:6379/0'),
      socket: {
        connectTimeout: Number(
          this.config.get('REDIS_CONNECT_TIMEOUT_MS', 3000),
        ),
      },
    });

    this.client.on('error', (error) => {
      this.logger.error(`Redis error: ${error.message}`);
    });

    this.client.on('reconnecting', () => {
      this.logger.warn('Redis reconectando');
    });
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) {
      this.logger.log('Redis desabilitado');
      return;
    }

    try {
      await this.client.connect();
      this.logger.log('Redis conectado');
    } catch (error) {
      this.logger.warn(
        `Redis indisponível; a aplicação continuará sem cache: ${this.errorMessage(error)}`,
      );
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.client.isOpen) {
      await this.client.quit();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isAvailable()) return null;

    try {
      const value = await this.client.get(this.buildKey(key));
      return value === null ? null : (JSON.parse(value) as T);
    } catch (error) {
      this.logger.warn(`Falha ao ler cache Redis: ${this.errorMessage(error)}`);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    if (!this.isAvailable()) return;

    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds && ttlSeconds > 0) {
        await this.client.set(this.buildKey(key), serialized, { EX: ttlSeconds });
      } else {
        await this.client.set(this.buildKey(key), serialized);
      }
    } catch (error) {
      this.logger.warn(`Falha ao gravar cache Redis: ${this.errorMessage(error)}`);
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.isAvailable()) return;

    try {
      await this.client.del(this.buildKey(key));
    } catch (error) {
      this.logger.warn(`Falha ao remover cache Redis: ${this.errorMessage(error)}`);
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isAvailable()) return false;

    try {
      return (await this.client.exists(this.buildKey(key))) === 1;
    } catch (error) {
      this.logger.warn(`Falha ao consultar Redis: ${this.errorMessage(error)}`);
      return false;
    }
  }

  async ping(): Promise<number> {
    if (!this.isAvailable()) {
      throw new Error('Redis indisponível');
    }

    const startedAt = Date.now();
    await this.client.ping();
    return Date.now() - startedAt;
  }

  private isAvailable(): boolean {
    return this.enabled && this.client.isReady;
  }

  private buildKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
