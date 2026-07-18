export type EmailCampaignStatus = 'SCHEDULED' | 'PROCESSING' | 'SENT' | 'CANCELLED' | 'FAILED';
export type EmailCampaignType =
  | 'paywall_recovery_1'
  | 'paywall_recovery_2'
  | 'paywall_recovery_3'
  | 'paywall_recovery_4'
  | 'paywall_recovery_5'
  | 'paid_customer_usage_check'
  | 'paid_customer_feedback'
  | 'paid_customer_testimonial_request'
  | 'paid_customer_repurchase_soft'
  | 'paid_customer_reactivation';
export type EmailCampaignCancelReason =
  | 'payment_approved'
  | 'new_resume_generated'
  | 'unsubscribed'
  | 'manual';

export interface EmailCampaignRecord {
  id: string;
  email: string;
  resumeId: string;
  type: EmailCampaignType;
  status: EmailCampaignStatus;
  scheduledFor: number;
  consentGiven: boolean;
  candidateName?: string;
  lang?: string;
  publicEditToken?: string;
  sentAt?: number;
  cancelReason?: EmailCampaignCancelReason;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
  ttl?: number;
  interactionAnswer?: string;
  interactionReason?: string;
  interactedAt?: number;
  lockToken?: string;
  lockOwner?: string;
  lockExpiresAt?: number;
}
