export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
  label?: string;
  sizeBytes?: number;
}

export interface KitDeliveryAttachmentMetadata {
  filename: string;
  label: string;
  sizeBytes?: number;
}

export interface KitDeliveryEmailInput {
  to: string;
  attachments: MailAttachment[];
  candidateName?: string;
  targetRole?: string;
  supportWhatsAppUrl?: string;
  idempotencyKey?: string;
}

export type EmailCategory = 'TRANSACTIONAL' | 'MARKETING';
