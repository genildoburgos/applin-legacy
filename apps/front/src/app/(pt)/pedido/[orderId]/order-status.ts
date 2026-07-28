export const INVALID_CHECKOUT_STATUSES = [
  'EXPIRED',
  'PRICE_STALE',
  'PAYMENT_AMOUNT_MISMATCH',
] as const;

export function isInvalidCheckoutStatus(status: string): boolean {
  return INVALID_CHECKOUT_STATUSES.some((terminalStatus) => terminalStatus === status);
}
