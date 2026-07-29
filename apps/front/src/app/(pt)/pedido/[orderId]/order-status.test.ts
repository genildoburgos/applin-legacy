import { describe, expect, it } from 'vitest';
import { invalidCheckoutAction, isInvalidCheckoutStatus } from './order-status';

describe('isInvalidCheckoutStatus', () => {
  it.each(['EXPIRED', 'PRICE_STALE', 'PAYMENT_AMOUNT_MISMATCH', 'PAYMENT_REQUIRES_REVIEW'])(
    'trata %s como terminal para interromper o polling',
    (status) => {
      expect(isInvalidCheckoutStatus(status)).toBe(true);
    },
  );

  it.each(['PAYMENT_AMOUNT_MISMATCH', 'PAYMENT_REQUIRES_REVIEW'])(
    'oferece somente suporte depois de pagamento aprovado em %s',
    (status) => {
      expect(invalidCheckoutAction(status)).toBe('support');
      expect(invalidCheckoutAction(status)).not.toBe('new-checkout');
    },
  );

  it.each(['PENDING', 'PROCESSING', 'APPROVED_CREDITED'])(
    'mantem polling para %s',
    (status) => {
      expect(isInvalidCheckoutStatus(status)).toBe(false);
    },
  );
});
