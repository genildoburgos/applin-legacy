import { BillingService } from '../billing.service';

describe('BillingService webhook inbox', () => {
  function createService(client: { send: jest.Mock }) {
    const service = Object.create(BillingService.prototype) as BillingService;
    (service as any).dynamoClient = client;
    (service as any).webhookInboxTable = 'BillingWebhookInbox';
    return service;
  }

  it('persiste o evento uma única vez por fingerprint', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const service = createService(client);

    await service.enqueueWebhookNotification({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'request-1',
    });

    expect(client.send).toHaveBeenCalledTimes(1);
    const command = client.send.mock.calls[0][0] as { input: Record<string, unknown> };
    expect(command.input.TableName).toBe('BillingWebhookInbox');
    expect(command.input.ConditionExpression).toBe('attribute_not_exists(paymentId)');
    expect(command.input.Item).toEqual(expect.objectContaining({
      recordType: 'BILLING_WEBHOOK',
      webhookType: 'payment',
      webhookPaymentId: 'pay-1',
      requestId: 'request-1',
      status: 'PENDING',
    }));
  });

  it('processa evento pendente e marca a inbox como concluída', async () => {
    const client = {
      send: jest.fn()
        .mockResolvedValueOnce({
          Items: [{
            paymentId: 'webhook-1',
            recordType: 'BILLING_WEBHOOK',
            webhookType: 'payment',
            webhookPaymentId: 'pay-1',
            requestId: 'request-1',
            status: 'PENDING',
          }],
        })
        .mockResolvedValueOnce({ Items: [] })
        .mockResolvedValueOnce({ Items: [] })
        .mockResolvedValue({}),
    };
    const service = createService(client);
    service.handleWebhookNotification = jest.fn().mockResolvedValue({
      received: true,
      credited: true,
    });

    await expect(service.processPendingWebhookNotifications()).resolves.toBe(1);
    expect(service.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'request-1',
    });
    expect(client.send).toHaveBeenCalledTimes(5);
    expect((client.send.mock.calls[4][0] as { input: Record<string, unknown> }).input
      .ExpressionAttributeValues).toEqual(expect.objectContaining({ ':completed': 'COMPLETED' }));
  });
});
