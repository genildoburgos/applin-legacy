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
  accessUrl?: string;
  idempotencyKey?: string;
}

export type EmailCategory = 'TRANSACTIONAL' | 'MARKETING';
