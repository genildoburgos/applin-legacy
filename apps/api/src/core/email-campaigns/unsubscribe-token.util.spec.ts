import { generateUnsubscribeToken, verifyUnsubscribeToken } from './unsubscribe-token.util';

describe('unsubscribe-token.util', () => {
  const SECRET = 'test-secret-32-bytes-long-enough!!';

  describe('generateUnsubscribeToken', () => {
    it('should return a string with exactly two dot-separated parts', () => {
      const token = generateUnsubscribeToken('user@example.com', SECRET);
      const parts = token.split('.');
      expect(parts).toHaveLength(2);
      expect(parts[0].length).toBeGreaterThan(0);
      expect(parts[1].length).toBeGreaterThan(0);
    });

    it('should produce the same token for the same input (deterministic)', () => {
      const t1 = generateUnsubscribeToken('user@example.com', SECRET);
      const t2 = generateUnsubscribeToken('user@example.com', SECRET);
      expect(t1).toBe(t2);
    });

    it('should normalise email to lowercase before encoding', () => {
      const t1 = generateUnsubscribeToken('User@Example.COM', SECRET);
      const t2 = generateUnsubscribeToken('user@example.com', SECRET);
      expect(t1).toBe(t2);
    });

    it('should produce different tokens for different emails', () => {
      const t1 = generateUnsubscribeToken('a@example.com', SECRET);
      const t2 = generateUnsubscribeToken('b@example.com', SECRET);
      expect(t1).not.toBe(t2);
    });

    it('should produce different tokens for different secrets', () => {
      const t1 = generateUnsubscribeToken('user@example.com', 'secret-one');
      const t2 = generateUnsubscribeToken('user@example.com', 'secret-two');
      expect(t1).not.toBe(t2);
    });
  });

  describe('verifyUnsubscribeToken', () => {
    it('should return the email when the token is valid', () => {
      const token = generateUnsubscribeToken('user@example.com', SECRET);
      const result = verifyUnsubscribeToken(token, SECRET);
      expect(result).toBe('user@example.com');
    });

    it('should return null for an empty string', () => {
      expect(verifyUnsubscribeToken('', SECRET)).toBeNull();
    });

    it('should return null when the token has no dot separator', () => {
      expect(verifyUnsubscribeToken('nodottoken', SECRET)).toBeNull();
    });

    it('should return null when the signature is tampered', () => {
      const token = generateUnsubscribeToken('user@example.com', SECRET);
      const [encoded] = token.split('.');
      const tampered = `${encoded}.deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef`;
      expect(verifyUnsubscribeToken(tampered, SECRET)).toBeNull();
    });

    it('should return null when the encoded email is tampered', () => {
      const token = generateUnsubscribeToken('user@example.com', SECRET);
      const [, sig] = token.split('.');
      const tamperedEncoded = Buffer.from('evil@hacker.com').toString('base64url');
      const tampered = `${tamperedEncoded}.${sig}`;
      expect(verifyUnsubscribeToken(tampered, SECRET)).toBeNull();
    });

    it('should return null when verified with a different secret', () => {
      const token = generateUnsubscribeToken('user@example.com', SECRET);
      expect(verifyUnsubscribeToken(token, 'wrong-secret')).toBeNull();
    });

    it('should return null for a token with more than one dot', () => {
      expect(verifyUnsubscribeToken('a.b.c', SECRET)).toBeNull();
    });
  });
});
