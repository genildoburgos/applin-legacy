import type { BillingOfferCode } from '@/lib/billing';

export interface ResumeAccess {
  offerCode: Extract<BillingOfferCode, 'PDF_ONLY' | 'COMPLETE'> | null;
  canDownloadPdf: boolean;
  canEditBasic: boolean;
  canEditFull: boolean;
  canChangeTemplate: boolean;
  canDownloadDocx: boolean;
  canViewFullReport: boolean;
}

export const DEFAULT_PUBLIC_RESUME_ACCESS: ResumeAccess = {
  offerCode: null,
  canDownloadPdf: false,
  canEditBasic: true,
  canEditFull: false,
  canChangeTemplate: false,
  canDownloadDocx: false,
  canViewFullReport: false,
};

const BASIC_EDIT_FIELDS = [
  'name',
  'title',
  'email',
  'phone_e164',
  'phone_display',
  'location',
  'linkedin_url',
  'linkedin_label',
  'github_url',
  'github_label',
  'extra_links',
  'website_url',
  'website_label',
  'summary',
] as const;

export function pickBasicResumeEditData(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    BASIC_EDIT_FIELDS
      .filter((field) => Object.prototype.hasOwnProperty.call(data, field))
      .map((field) => [field, data[field]]),
  );
}
