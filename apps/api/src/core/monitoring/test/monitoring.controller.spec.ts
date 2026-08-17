import { Test, TestingModule } from '@nestjs/testing';
import { MonitoringController } from '../monitoring.controller';
import { MonitoringService, MonitoringSnapshot } from '../monitoring.service';
import { AdminAuthGuard } from '../../auth/guard/admin-auth.guard';
import { ExecutionContext } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';

describe('MonitoringController', () => {
  let controller: MonitoringController;
  let serviceMock: { getSnapshot: jest.Mock };
  let gatewayServiceMock: { getGatewayStatus: jest.Mock; runAccessDiagnostics: jest.Mock };

  beforeEach(async () => {
    serviceMock = {
      getSnapshot: jest.fn(),
    };

    gatewayServiceMock = {
      getGatewayStatus: jest.fn(),
      runAccessDiagnostics: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MonitoringController],
      providers: [
        { provide: MonitoringService, useValue: serviceMock },
        { provide: AiGatewayService, useValue: gatewayServiceMock },
      ],
    })
      .overrideGuard(AdminAuthGuard)
      .useValue({
        canActivate: (_context: ExecutionContext) => true,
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

  describe('getAiStatus', () => {
    it('should return AI status and metrics', async () => {
      const mockSnapshot = {
        ai: {
          successCount: 10,
          errorsCount: 2,
          avgDurationMs: 1500,
          byModel: { 'gemini-2.5-flash': { successCount: 10, errorsCount: 2, avgDurationMs: 1500 } }
        }
      } as unknown as MonitoringSnapshot;

      const mockGatewayStatus = {
        totalKeys: 1,
        keys: [{ index: 0, hint: '***1234', onCooldown: false, cooldownRemainingMs: 0 }]
      };

      serviceMock.getSnapshot.mockResolvedValueOnce(mockSnapshot);
      gatewayServiceMock.getGatewayStatus.mockReturnValueOnce(mockGatewayStatus);

      const result = await controller.getAiStatus();

      expect(serviceMock.getSnapshot).toHaveBeenCalled();
      expect(gatewayServiceMock.getGatewayStatus).toHaveBeenCalled();
      expect(result).toEqual({
        byModel: mockSnapshot.ai.byModel,
        gatewayStatus: mockGatewayStatus,
        lastDiagnostics: null,
      });
    });
  });

  describe('runDiagnostics', () => {
    it('should execute diagnostics and return result', async () => {
      const mockDiagnosticsReport = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        summary: { totalKeys: 1, keysWithListModelsOk: 1, keysWithGenerateProbeOk: 1 },
        keys: []
      };

      gatewayServiceMock.runAccessDiagnostics.mockResolvedValueOnce(mockDiagnosticsReport);

      const result = await controller.runDiagnostics();

      expect(gatewayServiceMock.runAccessDiagnostics).toHaveBeenCalledWith('optimize');
      expect(result).toBe(mockDiagnosticsReport);
    });
  });
});
