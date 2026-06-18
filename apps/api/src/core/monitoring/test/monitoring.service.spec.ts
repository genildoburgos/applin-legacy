import { Test, TestingModule } from '@nestjs/testing';
import { MonitoringService } from '../monitoring.service';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

describe('MonitoringService', () => {
  let service: MonitoringService;
  let dynamoClientMock: { send: jest.Mock };

  beforeEach(async () => {
    dynamoClientMock = {
      send: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MonitoringService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
      ],
    }).compile();

    service = module.get<MonitoringService>(MonitoringService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('incrementMetric', () => {
    it('should call UpdateCommand with correct parameters', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.incrementMetric('test_metric', 5);

      expect(dynamoClientMock.send).toHaveBeenCalledWith(expect.any(UpdateCommand));
      const command = dynamoClientMock.send.mock.calls[0][0] as UpdateCommand;
      expect(command.input.TableName).toBe('applin-global-metrics-dev');
      expect(command.input.Key).toEqual({ id: 'global_metrics' });
      expect(command.input.UpdateExpression).toBe('ADD #attr :amount');
      expect(command.input.ExpressionAttributeNames).toEqual({ '#attr': 'test_metric' });
      expect(command.input.ExpressionAttributeValues).toEqual({ ':amount': 5 });
    });

    it('should handle errors gracefully', async () => {
      dynamoClientMock.send.mockRejectedValueOnce(new Error('DynamoDB Error'));

      await expect(service.incrementMetric('test_metric')).resolves.not.toThrow();
      expect(dynamoClientMock.send).toHaveBeenCalled();
    });
  });

  describe('getPersistedMetrics', () => {
    it('should return metrics when item exists', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({
        Item: { id: 'global_metrics', metric1: 10, metric2: 20 },
      });

      const metrics = await service.getPersistedMetrics();

      expect(dynamoClientMock.send).toHaveBeenCalledWith(expect.any(GetCommand));
      expect(metrics).toEqual({ id: 'global_metrics', metric1: 10, metric2: 20 });
    });

    it('should return empty object when item does not exist', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({});

      const metrics = await service.getPersistedMetrics();

      expect(metrics).toEqual({});
    });

    it('should handle errors and return empty object', async () => {
      dynamoClientMock.send.mockRejectedValueOnce(new Error('DynamoDB Error'));

      const metrics = await service.getPersistedMetrics();

      expect(metrics).toEqual({});
    });
  });

  describe('tracking operations', () => {
    it('should track requests and calculate average, P95, and P99 response times in snapshot', async () => {
      for (let i = 1; i <= 100; i++) {
        service.trackRequest('/test', 200, i * 10);
      }

      dynamoClientMock.send.mockResolvedValueOnce({ Item: {} });
      const snapshot = await service.getSnapshot();

      expect(snapshot.requests.totalRequests).toBe(100);
      expect(snapshot.requests.avgResponseTime).toBe(505);
      expect(snapshot.requests.p95ResponseTime).toBe(960);
      expect(snapshot.requests.p99ResponseTime).toBe(1000);
    });

    it('should call incrementMetric when email is sent', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackEmailSent('welcome');
      expect(dynamoClientMock.send).toHaveBeenCalledWith(expect.any(UpdateCommand));
      const command = dynamoClientMock.send.mock.calls[0][0] as UpdateCommand;
      expect(command.input.ExpressionAttributeNames).toEqual({ '#attr': 'emails_sent_welcome' });
    });

    it('should call incrementMetric when email fails', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackEmailFailed('reset_password');
      expect(dynamoClientMock.send).toHaveBeenCalledWith(expect.any(UpdateCommand));
      const command = dynamoClientMock.send.mock.calls[0][0] as UpdateCommand;
      expect(command.input.ExpressionAttributeNames).toEqual({ '#attr': 'emails_failed_reset_password' });
    });

    it('should call incrementMetric when resume is generated', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackResumeGenerated('pt', 'modern');
      // Increments totalGenerated, lang_pt, template_modern (3 times)
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(3);
    });

    it('should call incrementMetric when resume fails', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackResumeFailed();
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });

    it('should call incrementMetric when checkout is created', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackCheckoutCreated();
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });

    it('should call incrementMetric when payment is approved', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackPaymentApproved(1500); // 15.00
      // Increments paymentsApproved and totalRevenue
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(2);
    });

    it('should call incrementMetric when payment fails', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackPaymentFailed();
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });

    it('should call incrementMetric when AI generation is tracked', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackAiGeneration(1200);
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(2);
    });

    it('should call incrementMetric when AI error is tracked', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackAiError();
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });

    it('should call incrementMetric when AI generation by model is tracked', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackAiGenerationByModel('gemini-2.5-flash', 1200);
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(2);
    });

    it('should call incrementMetric when AI error by model is tracked', () => {
      dynamoClientMock.send.mockResolvedValue({ });
      service.trackAiErrorByModel('gemini-2.5-flash');
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });
  });

  describe('getSnapshot', () => {
    it('should aggregate metrics from DynamoDB and system details', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({
        Item: {
          id: 'global_metrics',
          emails_sent_welcome: 5,
          emails_failed_welcome: 1,
          resumes_totalGenerated: 10,
          resumes_totalFailed: 2,
          resumes_lang_pt: 8,
          resumes_template_modern: 10,
          billing_checkoutsCreated: 15,
          billing_paymentsApproved: 7,
          billing_paymentsFailed: 3,
          billing_totalRevenue: 7500,
          ai_generation_success_count: 5,
          ai_generation_time_sum: 10000,
          ai_errors_count: 3,
          ai_model_gemini_2_5_flash_success: 5,
          ai_model_gemini_2_5_flash_time_sum: 10000,
          ai_model_gemini_2_5_flash_errors: 3,
        },
      });

      const snapshot = await service.getSnapshot();

      expect(snapshot.system).toBeDefined();
      expect(snapshot.requests).toBeDefined();
      expect(snapshot.emails).toEqual({
        sent: { welcome: 5 },
        failed: { welcome: 1 },
        totalSent: 5,
        totalFailed: 1,
      });
      expect(snapshot.resumes).toEqual({
        totalGenerated: 10,
        totalFailed: 2,
        byLanguage: { pt: 8 },
        byTemplate: { modern: 10 },
        lastGeneratedAt: null,
      });
      expect(snapshot.billing).toEqual({
        checkoutsCreated: 15,
        paymentsApproved: 7,
        paymentsFailed: 3,
        totalRevenue: 7500,
        couponDeliveries: 0,
      });

      expect(snapshot.ai).toEqual({
        successCount: 5,
        errorsCount: 3,
        avgDurationMs: 2000,
        byModel: {
          gemini_2_5_flash: {
            successCount: 5,
            errorsCount: 3,
            avgDurationMs: 2000,
          },
        },
      });
    });
  });
});
