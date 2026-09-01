export type WhatsappInboxStatus = 'RECEIVED' | 'PROCESSING' | 'PROCESSED' | 'FAILED' | 'IGNORED';

export interface IncomingWhatsappMessage {
  instance: string;
  event: string;
  eventId: string;
  messageId: string;
  sender: string;
  pushName?: string;
  text: string;
  fromMe: false;
}

export interface NormalizedWhatsappWebhook {
  instance: string;
  event: string;
  eventId: string;
  messageId?: string;
  message?: IncomingWhatsappMessage;
}
