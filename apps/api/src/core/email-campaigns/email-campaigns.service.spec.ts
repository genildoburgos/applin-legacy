import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  PutCommand,
  QueryCommand,
  UpdateCommand,
  ScanCommand,
  GetCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { EmailCampaignsService } from './email-campaigns.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { RecoveryEmailEnricher } from './recovery-email-enricher/recovery-email-enricher.service';

const sesV2SendMock = jest.fn();

jest.mock('@aws-sdk/client-sesv2', () => {
  return {
    SESv2Client: jest.fn().mockImplementation(() => ({
      send: sesV2SendMock,
    })),
    GetSuppressedDestinationCommand: jest.fn().mockImplementation((args) => ({
      type: 'GetSuppressedDestinationCommand',
      ...args,
    })),
  };
});

describe('EmailCampaignsService', () => {
  let service: EmailCampaignsService;
  let dynamoClientMock: { send: jest.Mock };
  let mailServiceMock: { sendPaywallRecoveryEmail: jest.Mock };
  let configServiceMock: { get: jest.Mock };
  let recoveryEmailEnricherMock: { enrichRecoveryEmailData: jest.Mock };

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
        if (key === 'UNSUBSCRIBE_SECRET') return 'test-secret-32-bytes-long-enough!!';
        if (key === 'NEXT_PUBLIC_API_URL') return 'https://api.applin.com.br';
        return undefined;
      }),
    };

    recoveryEmailEnricherMock = {
      enrichRecoveryEmailData: jest.fn().mockResolvedValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailCampaignsService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: MailService, useValue: mailServiceMock },
        { provide: ConfigService, useValue: configServiceMock },
        { provide: RecoveryEmailEnricher, useValue: recoveryEmailEnricherMock },
      ],
    }).compile();

    service = module.get<EmailCampaignsService>(EmailCampaignsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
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

    it('should schedule new campaign steps (1 to 5) if no active campaign exists', async () => {
      const nowSpy = jest
        .spyOn(Date, 'now')
        .mockReturnValue(1_700_000_000_000);
      dynamoClientMock.send.mockResolvedValueOnce({ Items: [] });
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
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

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(6);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[3][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[4][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[5][0]).toBeInstanceOf(PutCommand);

      const put1 = dynamoClientMock.send.mock.calls[1][0] as PutCommand;
      const put2 = dynamoClientMock.send.mock.calls[2][0] as PutCommand;
      const put3 = dynamoClientMock.send.mock.calls[3][0] as PutCommand;
      const put4 = dynamoClientMock.send.mock.calls[4][0] as PutCommand;
      const put5 = dynamoClientMock.send.mock.calls[5][0] as PutCommand;

      expect(put1.input.Item!.email).toBe('test@example.com');
      expect(put1.input.Item!.status).toBe('SCHEDULED');
      expect(put1.input.Item!.candidateName).toBe('Test Candidate');
      expect(put1.input.Item!.publicEditToken).toBe('tok_abc123');

      expect(put1.input.Item!.type).toBe('paywall_recovery_1');
      expect(put2.input.Item!.type).toBe('paywall_recovery_2');
      expect(put3.input.Item!.type).toBe('paywall_recovery_3');
      expect(put4.input.Item!.type).toBe('paywall_recovery_4');
      expect(put5.input.Item!.type).toBe('paywall_recovery_5');
      expect(put5.input.Item!.scheduledFor - put5.input.Item!.createdAt).toBe(518400000);
      nowSpy.mockRestore();
    });

    it('should cancel active campaigns and create new 5-step sequence', async () => {
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [
          { id: 'camp_old_scheduled', email: 'test@example.com', status: 'SCHEDULED' },
          { id: 'camp_old_processing', email: 'test@example.com', status: 'PROCESSING' },
          { id: 'camp_old_sent', email: 'test@example.com', status: 'SENT' },
        ],
      });
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});

      await service.schedulePaywallRecovery({
        email: 'test@example.com',
        resumeId: 'res_new',
        consentGiven: true,
      });

      expect(dynamoClientMock.send).toHaveBeenCalledTimes(8);
      expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[3][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[4][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[5][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[6][0]).toBeInstanceOf(PutCommand);
      expect(dynamoClientMock.send.mock.calls[7][0]).toBeInstanceOf(PutCommand);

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
    let campaignsDb: Record<string, any> = {};
    let lastLockToken = '';

    beforeEach(() => {
      campaignsDb = {};
      lastLockToken = '';

      dynamoClientMock.send.mockImplementation(async (command) => {
        if (command instanceof QueryCommand) {
          const input = command.input;
          if (input.IndexName === 'StatusScheduledIndex') {
            const statusVal = input.ExpressionAttributeValues?.[':statusVal'];
            const items = Object.values(campaignsDb).filter((c) => c.status === statusVal);
            return { Items: items };
          }
          if (input.IndexName === 'EmailIndex') {
            const emailVal = input.ExpressionAttributeValues?.[':email'];
            const items = Object.values(campaignsDb).filter((c) => c.email === emailVal);
            return { Items: items };
          }
          return { Items: [] };
        }
        if (command instanceof GetCommand) {
          const id = command.input.Key?.id;
          return { Item: campaignsDb[id] };
        }
        if (command instanceof UpdateCommand) {
          const id = command.input.Key?.id;
          const values = command.input.ExpressionAttributeValues || {};
          if (campaignsDb[id]) {
            const nextStatus = values[':nextStatus'];
            if (nextStatus) {
              campaignsDb[id].status = nextStatus;
            }
            if (values[':lockToken']) campaignsDb[id].lockToken = values[':lockToken'];
            if (values[':lockOwner']) campaignsDb[id].lockOwner = values[':lockOwner'];
            if (values[':lockExpiresAt']) campaignsDb[id].lockExpiresAt = values[':lockExpiresAt'];
            if (values[':reason']) campaignsDb[id].cancelReason = values[':reason'];
            if (values[':errorMessage']) campaignsDb[id].errorMessage = values[':errorMessage'];
          }
          lastLockToken = values[':lockToken'] as string || lastLockToken;
          return {};
        }
        return {};
      });
    });

    it('should return processed=0 if no campaigns are due', async () => {
      dynamoClientMock.send.mockImplementationOnce(async () => ({ Items: [] }));
      dynamoClientMock.send.mockImplementationOnce(async () => ({ Items: [] }));

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 0, sent: 0, failed: 0, skipped: 0 });
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(2);
    });

    it('should send email and mark as SENT if not suppressed and send succeeds', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'test@example.com',
        resumeId: 'res_1',
        type: 'paywall_recovery_1',
        publicEditToken: 'tok_abc123',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      sesV2SendMock.mockRejectedValueOnce({ name: 'NotFoundException' });
      mailServiceMock.sendPaywallRecoveryEmail.mockResolvedValueOnce(undefined);

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 1, failed: 0, skipped: 0 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'camp_1',
          to: 'test@example.com',
          resumeId: 'res_1',
          publicEditToken: 'tok_abc123',
          candidateName: undefined,
          generatedAt: expect.any(Date),
          type: 'paywall_recovery_1',
          personalizedData: null,
        }),
      );

      const finalUpdate = dynamoClientMock.send.mock.calls
        .map(([c]) => c)
        .find(c => c instanceof UpdateCommand && c.input.ExpressionAttributeValues?.[':nextStatus'] === 'SENT') as UpdateCommand;
      expect(finalUpdate).toBeDefined();
      expect(finalUpdate.input.ExpressionAttributeValues?.[':nextStatus']).toBe('SENT');
      expect(campaignsDb.camp_1.status).toBe('SENT');
    });

    it('should mark as CANCELLED (unsubscribed) and not send if email is suppressed', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'suppressed@example.com',
        resumeId: 'res_1',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      sesV2SendMock.mockResolvedValueOnce({ SuppressedDestination: { EmailAddress: 'suppressed@example.com' } });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();

      const finalUpdate = dynamoClientMock.send.mock.calls[3][0] as UpdateCommand;
      expect(finalUpdate.input.ExpressionAttributeValues?.[':reason']).toBe('unsubscribed');
      expect(campaignsDb.camp_1.status).toBe('CANCELLED');
    });

    it('should increment skipped if ConditionalCheckFailedException occurs during lock', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'test@example.com',
        resumeId: 'res_1',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      const mockException = new ConditionalCheckFailedException({ message: 'Failed condition', $metadata: {} });
      dynamoClientMock.send.mockImplementation(async (command) => {
        if (command instanceof QueryCommand) {
          const input = command.input;
          if (input.IndexName === 'StatusScheduledIndex') {
            const statusVal = input.ExpressionAttributeValues?.[':statusVal'];
            if (statusVal === 'SCHEDULED') {
              return { Items: [campaignsDb.camp_1] };
            }
          }
        }
        if (command instanceof UpdateCommand) {
          throw mockException;
        }
        return {};
      });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();
    });

    it('should mark as FAILED and log error if mail sending fails', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'test@example.com',
        resumeId: 'res_1',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      sesV2SendMock.mockRejectedValueOnce({ name: 'NotFoundException' });
      mailServiceMock.sendPaywallRecoveryEmail.mockRejectedValueOnce(new Error('SMTP Error'));

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 1, skipped: 0 });

      const finalUpdate = dynamoClientMock.send.mock.calls
        .map(([c]) => c)
        .find(c => c instanceof UpdateCommand && c.input.ExpressionAttributeValues?.[':nextStatus'] === 'FAILED') as UpdateCommand;
      expect(finalUpdate).toBeDefined();
      expect(finalUpdate.input.ExpressionAttributeValues?.[':nextStatus']).toBe('FAILED');
      expect(finalUpdate.input.ExpressionAttributeValues?.[':errorMessage']).toBe('SMTP Error');
      expect(campaignsDb.camp_1.status).toBe('FAILED');
    });

    it('should skip sending if fresh status check returns CANCELLED (concurrent payment)', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'test@example.com',
        resumeId: 'res_1',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      sesV2SendMock.mockRejectedValueOnce({ name: 'NotFoundException' });

      // Override GetCommand to return CANCELLED status
      dynamoClientMock.send.mockImplementation(async (command) => {
        if (command instanceof QueryCommand) {
          const input = command.input;
          if (input.IndexName === 'StatusScheduledIndex') {
            const statusVal = input.ExpressionAttributeValues?.[':statusVal'];
            if (statusVal === 'SCHEDULED') {
              return { Items: [campaignsDb.camp_1] };
            }
          }
          return { Items: [] };
        }
        if (command instanceof UpdateCommand) {
          lastLockToken = command.input.ExpressionAttributeValues?.[':lockToken'] as string || lastLockToken;
          return {};
        }
        if (command instanceof GetCommand) {
          return { Item: { id: 'camp_1', status: 'CANCELLED', lockToken: lastLockToken } };
        }
        return {};
      });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();
    });

    it('should cancel testimonial request if user has negative feedback history', async () => {
      campaignsDb.camp_1 = {
        id: 'camp_1',
        email: 'test@example.com',
        resumeId: 'res_1',
        type: 'paid_customer_testimonial_request',
        status: 'SCHEDULED',
        createdAt: Date.now(),
      };

      dynamoClientMock.send.mockImplementation(async (command) => {
        if (command instanceof QueryCommand) {
          const input = command.input;
          if (input.IndexName === 'StatusScheduledIndex') {
            const statusVal = input.ExpressionAttributeValues?.[':statusVal'];
            if (statusVal === 'SCHEDULED') {
              return { Items: [campaignsDb.camp_1] };
            }
          }
          if (input.IndexName === 'EmailIndex') {
            return { Items: [{ type: 'paid_customer_feedback', interactionAnswer: 'worse' }] };
          }
          return { Items: [] };
        }
        if (command instanceof UpdateCommand) {
          lastLockToken = command.input.ExpressionAttributeValues?.[':lockToken'] as string || lastLockToken;
          return {};
        }
        return {};
      });

      const result = await service.processDueEmails();

      expect(result).toEqual({ processed: 1, sent: 0, failed: 0, skipped: 1 });
      expect(mailServiceMock.sendPaywallRecoveryEmail).not.toHaveBeenCalled();

      const cancelCall = dynamoClientMock.send.mock.calls[4][0] as UpdateCommand;
      expect(cancelCall.input.ExpressionAttributeValues?.[':nextStatus']).toBe('CANCELLED');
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
      expect(put1.input.Item!.scheduledFor - put1.input.Item!.createdAt).toBe(7200000);

      const put5 = dynamoClientMock.send.mock.calls[7][0] as PutCommand;
      expect(put5.input.Item!.type).toBe('paid_customer_reactivation');
    });
  });

  describe('generateUnsubscribeUrl', () => {
    it('should return a URL pointing to the API unsubscribe endpoint', () => {
      const url = service.generateUnsubscribeUrl('user@example.com');
      expect(url).toMatch(/^https:\/\/api\.applin\.com\.br\/email-campaigns\/unsubscribe\?token=/);
    });

    it('should encode a different token for different emails', () => {
      const url1 = service.generateUnsubscribeUrl('a@example.com');
      const url2 = service.generateUnsubscribeUrl('b@example.com');
      expect(url1).not.toBe(url2);
    });
  });

  describe('unsubscribeByToken', () => {
    it('should cancel all active campaigns and return the email on a valid token', async () => {
      // generate a real token for the test email
      const email = 'victim@example.com';
      const url = service.generateUnsubscribeUrl(email);
      const token = new URL(url).searchParams.get('token')!;

      // DB: queryCampaignsByEmail returns two active records
      dynamoClientMock.send.mockResolvedValueOnce({
        Items: [
          { id: 'camp_1', email, status: 'SCHEDULED' },
          { id: 'camp_2', email, status: 'PROCESSING' },
        ],
      });
      // DB: two UpdateCommands (cancel)
      dynamoClientMock.send.mockResolvedValueOnce({});
      dynamoClientMock.send.mockResolvedValueOnce({});

      const result = await service.unsubscribeByToken(token);

      expect(result).toBe(email);
      // 1 QueryCommand + 2 UpdateCommands
      expect(dynamoClientMock.send).toHaveBeenCalledTimes(3);
      expect(dynamoClientMock.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);
      expect(dynamoClientMock.send.mock.calls[2][0]).toBeInstanceOf(UpdateCommand);
    });

    it('should return null for a tampered token without touching DynamoDB', async () => {
      const result = await service.unsubscribeByToken('invalid.token');
      expect(result).toBeNull();
      expect(dynamoClientMock.send).not.toHaveBeenCalled();
    });

    it('should return null for an empty token', async () => {
      const result = await service.unsubscribeByToken('');
      expect(result).toBeNull();
      expect(dynamoClientMock.send).not.toHaveBeenCalled();
    });

    it('should still return the email even if DynamoDB throws during cancel', async () => {
      const email = 'error@example.com';
      const url = service.generateUnsubscribeUrl(email);
      const token = new URL(url).searchParams.get('token')!;

      dynamoClientMock.send.mockRejectedValueOnce(new Error('DynamoDB unavailable'));

      const result = await service.unsubscribeByToken(token);
      // returns email despite DB error (logged, not thrown)
      expect(result).toBe(email);
    });
  });
});
