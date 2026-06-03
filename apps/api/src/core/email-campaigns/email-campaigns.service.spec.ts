import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  PutCommand,
  QueryCommand,
  UpdateCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { EmailCampaignsService } from './email-campaigns.service';
import { MailService } from '../../infrastructure/mail/mail.service';

describe('EmailCampaignsService', () => {
  let service: EmailCampaignsService;
  let dynamoClientMock: { send: jest.Mock };
  let mailServiceMock: { sendPaywallRecoveryEmail: jest.Mock };
  let configServiceMock: { get: jest.Mock };
  let originalFetch: typeof global.fetch;

  beforeAll(() => {
    originalFetch = global.fetch;
  });

  beforeEach(async () => {
    dynamoClientMock = {
      send: jest.fn(),
    };

    mailServiceMock = {
      sendPaywallRecoveryEmail: jest.fn(),
    };

    configServiceMock = {
      get: jest.fn((key: string) => {
        if (key === 'TABLE_EMAIL_CAMPAIGNS') return 'applin-email-campaigns-dev';
        if (key === 'EMAIL_RECOVERY_DELAY_MS') return '7200000';
        if (key === 'RESEND_API_KEY') return 're_test_key';
        return undefined;
      }),
    };

    global.fetch = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailCampaignsService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: MailService, useValue: mailServiceMock },
        { provide: ConfigService, useValue: configServiceMock },
      ],
    }).compile();

    service = module.get<EmailCampaignsService>(EmailCampaignsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  describe('schedulePaywallRecovery', () => {
    it('should return without persisting if consentGiven is false', async () => {
      await service.schedulePaywallRecovery({
        email: 'test@example.com',
        resumeId: 'res_123',
        consentGiven: false,
      });

      expect(dynamoClientMock.send).not.toHaveBeenCalled();
    });

    it('should schedule new campaign steps (1, 2 and 3) if no active campaign exists', async () => {
      // QueryCommand for EmailIndex returns empty list of campaigns
      dynamoClientMock.send.mockResolvedValueOnce({ Items: [] });
      // PutCommands for steps 1, 2, and 3 return success
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.schedulePaywallRecovery({
        email: 'test@example.com',
        resumeId: 'res_123',
        consentGiven: true,
        candidateName: 'Test Candidate',
        publicEditToken: 'tok_abc123',
      });

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(4);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[3][0]).toBeInstanceOf(PutCommand);

      const put1 = dynamoClientMock.send.mock.calls[1][0] as PutCommand;
      const put2 = dynamoClientMock.send.mock.calls[2][0] as PutCommand;
      const put3 = dynamoClientMock.send.mock.calls[3][0] as PutCommand;

      expect(put1.input.Item!.email).toBe('test@example.com');
      expect(put1.input.Item!.status).toBe('SCHEDULED');
      expect(put1.input.Item!.candidateName).toBe('Test Candidate');
      expect(put1.input.Item!.publicEditToken).toBe('tok_abc123');

      expect(put1.input.Item!.type).toBe('paywall_recovery_1');
      expect(put2.input.Item!.type).toBe('paywall_recovery_2');
      expect(put3.input.Item!.type).toBe('paywall_recovery_3');
    });

    it('should cancel active campaigns and create new 3-step sequence', async () => {
      // QueryCommand returns active campaigns for the same e-mail
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [
          { id: 'camp_old_scheduled', email: 'test@example.com', status: 'SCHEDULED' },
          { id: 'camp_old_processing', email: 'test@example.com', status: 'PROCESSING' },
          { id: 'camp_old_sent', email: 'test@example.com', status: 'SENT' },
        ],
      });
      // UpdateCommand (cancel) returns success for the two active records
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      // PutCommands (create new 3 steps) return success
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.schedulePaywallRecovery({
        email: 'test@example.com',
        resumeId: 'res_new',
        consentGiven: true,
      });

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(6);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[3][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[4][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[5][0]).toBeInstanceOf(PutCommand);

      const updateCommand1 = dynamoClientMock.send.mock.calls[1][0] as UpdateCommand;
      const updateCommand2 = dynamoClientMock.send.mock.calls[2][0] as UpdateCommand;
      expect(updateCommand1.input.Key).toEqual({ id: 'camp_old_scheduled' });
      expect(updateCommand2.input.Key).toEqual({ id: 'camp_old_processing' });
      expect(updateCommand1.input.ExpressionAttributeValues?.[':reason']).toBe('new_resume_generated');
      expect(updateCommand2.input.ExpressionAttributeValues?.[':reason']).toBe('new_resume_generated');

      const putCommand = dynamoClientMock.send.mock.calls[3][0] as PutCommand;
      expect(putCommand.input.Item!.resumeId).toBe('res_new');
      expect(putCommand.input.Item!.type).toBe('paywall_recovery_1');
    });
  });

  describe('cancelByResumeId', () => {
    it('should mark scheduled campaigns as cancelled and not modify sent ones', async () => {
      // QueryCommand on ResumeIdIndex returns scheduled campaign
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_to_cancel', resumeId: 'res_123', status: 'SCHEDULED' }],
      });
      // UpdateCommand (cancel) returns success
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.cancelByResumeId('res_123', 'payment_approved');

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(2);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);

      const updateCommand = dynamoClientMock.send.mock.calls[1][0] as UpdateCommand;
      expect(updateCommand.input.Key).toEqual({ id: 'camp_to_cancel' });
      expect(updateCommand.input.ExpressionAttributeValues?.[':reason']).toBe('payment_approved');
    });

    it('should ignore if query returns no scheduled campaigns', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({ Items: [] });

      await service.cancelByResumeId('res_123', 'payment_approved');

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
    });
  });

  describe('processDueEmails', () => {
    it('should return processed=0 if no campaigns are due', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({ Items: [] });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 0, sent: 0, failed: 0, skipped: 0 });
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(1);
    });

    it('should send email and mark as SENT if not suppressed and send succeeds', async () => {
      // 1. QueryCommand returns 1 campaign due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'test@example.com', resumeId: 'res_1', type: 'paywall_recovery_1', publicEditToken: 'tok_abc123', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock (SCHEDULED -> PROCESSING)
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 3. fetch for suppression check (mock unsuppressed)
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 200,
        json: async () => ({ suppressed: false }),
      });
      // 4. GetCommand for fresh status check (returns Item with status PROCESSING)
      dynamoClientMock.send.mockResolvedValueOnce({
        Item: { id: 'camp_1', status: 'PROCESSING' }
      });
      // 5. mailServiceMock succeeds
      mailServiceMock.sendPaywallRecoveryEmail.mockResolvedValueOnce(undefined);
      // 6. UpdateCommand (PROCESSING -> SENT)
      dynamoClientMock.send.mockResolvedValueOnce({});

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 1, failed: 0, skipped: 0 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).toHaveBeenCalledWith({
        id: 'camp_1',
        to: 'test@example.com',
        resumeId: 'res_1',
        publicEditToken: 'tok_abc123',
        candidateName: undefined,
        generatedAt: expect.any(Date),
        type: 'paywall_recovery_1',
      });

      const finalUpdate = dynamoClientMock.send.mock.calls[3][0] as UpdateCommand;
      expect(finalUpdate.input.ExpressionAttributeValues?.[':sent']).toBe('SENT');
    });

    it('should mark as CANCELLED (unsubscribed) and not send if email is suppressed', async () => {
      // 1. QueryCommand returns 1 campaign due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'suppressed@example.com', resumeId: 'res_1', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock (SCHEDULED -> PROCESSING)
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 3. fetch for suppression check (mock suppressed)
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 200,
        json: async () => ({ suppressed: true }),
      });
      // 4. UpdateCommand (PROCESSING -> CANCELLED)
      dynamoClientMock.send.mockResolvedValueOnce({});

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();

      const finalUpdate = dynamoClientMock.send.mock.calls[2][0] as UpdateCommand;
      expect(finalUpdate.input.ExpressionAttributeValues?.[':reason']).toBe('unsubscribed');
    });

    it('should increment skipped if ConditionalCheckFailedException occurs during lock', async () => {
      // 1. QueryCommand returns 1 campaign due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'test@example.com', resumeId: 'res_1', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock throws ConditionalCheckFailedException
      const mockException = new ConditionalCheckFailedException({ message: 'Failed condition', $metadata: {} });
      dynamoClientMock.send.mockRejectedValueOnce(mockException);

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();
    });

    it('should mark as FAILED and log error if mail sending fails', async () => {
      // 1. QueryCommand returns 1 campaign due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'test@example.com', resumeId: 'res_1', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 3. fetch for suppression check (mock unsuppressed)
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 200,
        json: async () => ({ suppressed: false }),
      });
      // 4. GetCommand for fresh status check (returns Item with status PROCESSING)
      dynamoClientMock.send.mockResolvedValueOnce({
        Item: { id: 'camp_1', status: 'PROCESSING' }
      });
      // 5. mailServiceMock fails
      mailServiceMock.sendPaywallRecoveryEmail.mockRejectedValueOnce(new Error('SMTP Error'));
      // 6. UpdateCommand (PROCESSING -> FAILED)
      dynamoClientMock.send.mockResolvedValueOnce({});

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 1, skipped: 0 });

      const finalUpdate = dynamoClientMock.send.mock.calls[3][0] as UpdateCommand;
      expect(finalUpdate.input.ExpressionAttributeValues?.[':failed']).toBe('FAILED');
      expect(finalUpdate.input.ExpressionAttributeValues?.[':errorMessage']).toBe('SMTP Error');
    });

    it('should skip sending if fresh status check returns CANCELLED (concurrent payment)', async () => {
      // 1. QueryCommand returns 1 campaign due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'test@example.com', resumeId: 'res_1', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 3. fetch for suppression check (mock unsuppressed)
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 200,
        json: async () => ({ suppressed: false }),
      });
      // 4. GetCommand for fresh status check (returns Item with status CANCELLED)
      dynamoClientMock.send.mockResolvedValueOnce({
        Item: { id: 'camp_1', status: 'CANCELLED' }
      });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();
    });

    it('should cancel testimonial request if user has negative feedback history', async () => {
      // 1. QueryCommand returns testimonial request due
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ id: 'camp_1', email: 'test@example.com', resumeId: 'res_1', type: 'paid_customer_testimonial_request', status: 'SCHEDULED', createdAt: Date.now() }],
      });
      // 2. UpdateCommand for lock (SCHEDULED -> PROCESSING)
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 3. QueryCommand for EmailIndex history (returns a negative feedback record)
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [{ type: 'paid_customer_feedback', interactionAnswer: 'worse' }],
      });
      // 4. UpdateCommand to cancel due to negative feedback (PROCESSING -> CANCELLED)
      dynamoClientMock.send.mockResolvedValueOnce({});

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();

      // Verify the cancel command was executed
      const cancelCall = dynamoClientMock.send.mock.calls[3][0] as UpdateCommand;
      expect(cancelCall.input.ExpressionAttributeValues?.[':cancelled']).toBe('CANCELLED');
      expect(cancelCall.input.ExpressionAttributeValues?.[':reason']).toBe('manual');
    });
  });

  describe('getStats', () => {
    it('should aggregate campaigns stats correctly from Scan results', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [
          { status: 'SCHEDULED' },
          { status: 'SENT' },
          { status: 'SENT' },
          { status: 'CANCELLED', cancelReason: 'payment_approved' },
          { status: 'CANCELLED', cancelReason: 'new_resume_generated' },
          { status: 'FAILED' },
        ],
      });

      const stats = await service.getStats();

      expect(stats).toEqual({
        scheduled: 1,
        sent: 2,
        cancelled: 2,
        cancelledByPayment: 1,
        failed: 1,
      });
      expect(dynamoClientMock.send).toHaveBeenCalledWith(expect.any(ScanCommand));
    });
  });

  describe('schedulePaidCustomerFunnel', () => {
    it('should cancel active campaigns and create 5 new ones', async () => {
      // 1. QueryCommand on EmailIndex returns active campaigns
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [
          { id: 'camp_old_paid_scheduled', email: 'test@example.com', type: 'paid_customer_feedback', status: 'SCHEDULED' },
          { id: 'camp_old_paid_processing', email: 'test@example.com', type: 'paid_customer_reactivation', status: 'PROCESSING' },
          { id: 'camp_old_paid_sent', email: 'test@example.com', type: 'paid_customer_feedback', status: 'SENT' },
        ],
      });
      // 2-3. UpdateCommand (cancel) returns success for the two active records
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      // 4-8. PutCommands for steps 1-5 return success
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.schedulePaidCustomerFunnel({
        email: 'test@example.com',
        resumeId: 'res_123',
        candidateName: 'Test Candidate',
      });

      // Total calls: 1 (Query) + 2 (Update) + 5 (Puts) = 8
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(8);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[3][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[4][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[5][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[6][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[7][0]).toBeInstanceOf(PutCommand);

      const update1 = dynamoClientMock.send.mock.calls[1][0] as UpdateCommand;
      const update2 = dynamoClientMock.send.mock.calls[2][0] as UpdateCommand;
      expect(update1.input.Key).toEqual({ id: 'camp_old_paid_scheduled' });
      expect(update2.input.Key).toEqual({ id: 'camp_old_paid_processing' });

      const put1 = dynamoClientMock.send.mock.calls[3][0] as PutCommand;
      expect(put1.input.Item!.type).toBe('paid_customer_usage_check');

      const put5 = dynamoClientMock.send.mock.calls[7][0] as PutCommand;
      expect(put5.input.Item!.type).toBe('paid_customer_reactivation');
    });
  });
});
