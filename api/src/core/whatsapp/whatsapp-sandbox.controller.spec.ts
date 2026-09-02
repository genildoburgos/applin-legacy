import { NotFoundException } from '@nestjs/common';
import { WhatsappSandboxController } from './whatsapp-sandbox.controller';

describe('WhatsappSandboxController', () => {
  const session = {
    sessionId: 'session-1',
    instance: 'test-instance',
    number: '5587999999999',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    messages: [],
  };

  afterEach(() => {
    delete process.env.WHATSAPP_SANDBOX_ENABLED;
    delete process.env.NODE_ENV;
    delete process.env.WHATSAPP_FUNNEL_MODE;
    jest.restoreAllMocks();
  });

  it('keeps the interface disabled unless explicitly enabled', () => {
    const controller = new WhatsappSandboxController({} as never, {} as never, {} as never, {} as never);
    expect(() => controller.page({} as never)).toThrow(NotFoundException);
  });

  it('turns a typed message into the same normalized webhook flow', async () => {
    process.env.WHATSAPP_SANDBOX_ENABLED = 'true';
    process.env.WHATSAPP_WEBHOOK_SECRET = 'sandbox-secret';
    process.env.WHATSAPP_FUNNEL_MODE = 'agent-demo';

    const store = {
      get: jest.fn().mockResolvedValue(session),
      appendIncoming: jest.fn().mockResolvedValue(session),
    };
    const normalizer = {
      normalize: jest.fn().mockReturnValue({
        instance: 'test-instance',
        event: 'MESSAGES_UPSERT',
        eventId: 'test-instance:MESSAGES_UPSERT:message-1',
        messageId: 'message-1',
        message: {
          instance: 'test-instance',
          event: 'MESSAGES_UPSERT',
          eventId: 'test-instance:MESSAGES_UPSERT:message-1',
          messageId: 'message-1',
          sender: '5587999999999@s.whatsapp.net',
          text: 'Olá',
          fromMe: false,
        },
      }),
    };
    const webhook = { receive: jest.fn().mockResolvedValue({ accepted: true, duplicate: false, eventId: 'event-1' }) };
    const funnel = { resetSession: jest.fn() };
    const controller = new WhatsappSandboxController(store as never, normalizer as never, webhook as never, funnel as never);

    const result = await controller.message({
      instance: 'test-instance',
      number: '(87) 99999-9999',
      text: 'Olá',
      pushName: 'Contato',
    });

    expect(normalizer.normalize).toHaveBeenCalledWith(expect.objectContaining({ event: 'MESSAGES_UPSERT' }));
    expect(store.appendIncoming).toHaveBeenCalledWith({ instance: 'test-instance', number: '87999999999', text: 'Olá' });
    expect(webhook.receive).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.objectContaining({ conversationId: 'session-1' }) }),
      'sandbox-secret',
      { waitForProcessing: true },
    );
    expect(result).toEqual(expect.objectContaining({ mode: 'agent-demo', sessionId: 'session-1' }));
  });
});
