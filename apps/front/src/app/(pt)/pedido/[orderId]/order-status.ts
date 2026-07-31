export const INVALID_CHECKOUT_STATUSES = [
  'EXPIRED',
  'PRICE_STALE',
  'PAYMENT_AMOUNT_MISMATCH',
  'PAYMENT_REQUIRES_REVIEW',
] as const;

export function isInvalidCheckoutStatus(status: string): boolean {
  return INVALID_CHECKOUT_STATUSES.some((terminalStatus) => terminalStatus === status);
}

export function invalidCheckoutAction(status: string): 'new-checkout' | 'support' | null {
  if (status === 'EXPIRED' || status === 'PRICE_STALE') return 'new-checkout';
  if (status === 'PAYMENT_AMOUNT_MISMATCH' || status === 'PAYMENT_REQUIRES_REVIEW') {
    return 'support';
  }
  return null;
}
