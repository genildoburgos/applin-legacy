import { Test, TestingModule } from '@nestjs/testing';
import { MonitoringController } from '../monitoring.controller';
import { MonitoringService, MonitoringSnapshot } from '../monitoring.service';
import { AdminAuthGuard } from '../../auth/guard/admin-auth.guard';
import { ExecutionContext } from '@nestjs/common';

describe('MonitoringController', () => {
  let controller: MonitoringController;
  let serviceMock: { getSnapshot: jest.Mock };

  beforeEach(async () => {
    serviceMock = {
      getSnapshot: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MonitoringController],
      providers: [
        { provide: MonitoringService, useValue: serviceMock },
      ],
    })
      .overrideGuard(AdminAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => true,
      })
      .compile();

    controller = module.get<MonitoringController>(MonitoringController);
  });

  describe('getMetrics', () => {
    it('should return snapshot from service', async () => {
      const mockSnapshot = {
        system: { uptime: 100 },
        requests: { totalRequests: 10 },
        emails: { totalSent: 2 },
        resumes: { totalGenerated: 5 },
        billing: { totalRevenue: 1000 },
      } as unknown as MonitoringSnapshot;

      serviceMock.getSnapshot.mockResolvedValueOnce(mockSnapshot);

      const result = await controller.getMetrics();

      expect(serviceMock.getSnapshot).toHaveBeenCalled();
      expect(result).toBe(mockSnapshot);
    });
  });
});
