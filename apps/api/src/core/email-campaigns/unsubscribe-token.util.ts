import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Generates an HMAC-SHA256 unsubscribe token for a given email address.
 * The token encodes the email (base64url) + a signature, making it
 * tamper-proof without storing anything in the database.
 *
 * Format: `<base64url(email)>.<hmac-sha256-hex>`
 */
export function generateUnsubscribeToken(email: string, secret: string): string {
  const encodedEmail = Buffer.from(email.toLowerCase().trim()).toString('base64url');
  const sig = createHmac('sha256', secret).update(encodedEmail).digest('hex');
  return `${encodedEmail}.${sig}`;
}

/**
 * Verifies an unsubscribe token and returns the email if valid, or null if tampered.
 */
export function verifyUnsubscribeToken(
  token: string,
  secret: string,
): string | null {
  const parts = token.split('.');
  // base64url encoded email won't contain dots, but hex sig won't either,
  // so split should always yield exactly 2 parts
  if (parts.length !== 2) return null;

  const [encodedEmail, providedSig] = parts;

  const expectedSig = createHmac('sha256', secret).update(encodedEmail).digest('hex');

  // Constant-time comparison to prevent timing attacks
  const a = Buffer.from(providedSig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;

  try {
    return Buffer.from(encodedEmail, 'base64url').toString('utf-8');
  } catch {
    return null;
  }
}
