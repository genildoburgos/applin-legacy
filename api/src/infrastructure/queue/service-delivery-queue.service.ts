import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Queue } from 'bullmq';
import type { ServiceDeliveryOrder } from '../../core/services/delivery.service';
import { SERVICE_DELIVERY_QUEUE_INSTANCE } from './queue.constants';

@Injectable()
export class ServiceDeliveryQueueService implements OnApplicationShutdown {
  constructor(
    @Inject(SERVICE_DELIVERY_QUEUE_INSTANCE)
    private readonly queue: Queue,
  ) {}

  async add(order: ServiceDeliveryOrder, kitId: string): Promise<void> {
    await this.queue.add(
      'generate-and-deliver',
      { order, kitId },
      {
        jobId: `service-delivery:${order.orderId}:${order.serviceId}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 100 },
        removeOnFail: false,
      },
    );
  }

  async onApplicationShutdown(): Promise<void> {
    await this.queue.close();
  }
}
