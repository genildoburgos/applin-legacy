import { describe, expect, it } from 'vitest';
import { isInvalidCheckoutStatus } from './order-status';

describe('isInvalidCheckoutStatus', () => {
  it.each(['EXPIRED', 'PRICE_STALE', 'PAYMENT_AMOUNT_MISMATCH'])(
    'trata %s como terminal para interromper o polling',
    (status) => {
      expect(isInvalidCheckoutStatus(status)).toBe(true);
    },
  );

  it.each(['PENDING', 'PROCESSING', 'APPROVED_CREDITED'])(
    'mantem polling para %s',
    (status) => {
      expect(isInvalidCheckoutStatus(status)).toBe(false);
    },
  );
});
