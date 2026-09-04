import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { ServiceDeliveryQueueService } from './service-delivery-queue.service';
import { SERVICE_DELIVERY_QUEUE, SERVICE_DELIVERY_QUEUE_INSTANCE } from './queue.constants';

@Module({
  imports: [
    ConfigModule,
  ],
  providers: [
    {
      provide: SERVICE_DELIVERY_QUEUE_INSTANCE,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = new URL(config.get<string>('REDIS_URL', 'redis://localhost:6379/0'));
        return new Queue(SERVICE_DELIVERY_QUEUE, {
          connection: {
            host: url.hostname,
            port: Number(url.port || 6379),
            ...(url.username ? { username: decodeURIComponent(url.username) } : {}),
            ...(url.password ? { password: decodeURIComponent(url.password) } : {}),
            ...(url.pathname.length > 1 ? { db: Number(url.pathname.slice(1)) } : {}),
          },
          prefix: `${config.get<string>('REDIS_KEY_PREFIX', 'applin')}:bull`,
        });
      },
    },
    ServiceDeliveryQueueService,
  ],
  exports: [ServiceDeliveryQueueService],
})
export class QueueModule {}
