import { Injectable, Logger, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, type Job } from 'bullmq';
import { SERVICE_DELIVERY_QUEUE } from '../../infrastructure/queue/queue.constants';
import { DeliveryService, ServiceDeliveryOrder } from './delivery.service';

interface ServiceDeliveryJob {
  order: ServiceDeliveryOrder;
  kitId: string;
}

@Injectable()
export class ServiceDeliveryProcessor implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(ServiceDeliveryProcessor.name);
  private worker?: Worker;

  constructor(private readonly delivery: DeliveryService, private readonly config: ConfigService) {}

  onModuleInit(): void {
    const url = new URL(this.config.get<string>('REDIS_URL', 'redis://localhost:6379/0'));
    this.worker = new Worker(SERVICE_DELIVERY_QUEUE, (job) => this.process(job as Job<ServiceDeliveryJob>), {
      connection: {
        host: url.hostname,
        port: Number(url.port || 6379),
        ...(url.username ? { username: decodeURIComponent(url.username) } : {}),
        ...(url.password ? { password: decodeURIComponent(url.password) } : {}),
        ...(url.pathname.length > 1 ? { db: Number(url.pathname.slice(1)) } : {}),
      },
      prefix: `${this.config.get<string>('REDIS_KEY_PREFIX', 'applin')}:bull`,
      concurrency: 2,
    });
    this.worker.on('error', (error) => this.logger.error(`Service delivery worker error: ${error.message}`));
  }

  async onApplicationShutdown(): Promise<void> {
    await this.worker?.close();
  }

  async process(job: Job<ServiceDeliveryJob>): Promise<void> {
    this.logger.log(JSON.stringify({
      event: 'SERVICE_DELIVERY_JOB_STARTED',
      jobId: job.id,
      kitId: job.data.kitId,
      attempt: job.attemptsMade + 1,
    }));
    await this.delivery.processQueuedDelivery(job.data.order, job.data.kitId);
  }
}
