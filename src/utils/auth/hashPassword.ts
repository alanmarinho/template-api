import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hashed = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hashed}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  const hashedBuffer = scryptSync(password, salt, 64);

  const keyBuffer = Buffer.from(key, 'hex');

  return keyBuffer.length === hashedBuffer.length && timingSafeEqual(keyBuffer, hashedBuffer);
}