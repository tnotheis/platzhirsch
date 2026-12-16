import { createHmac, timingSafeEqual } from 'node:crypto';

const accounts = ['test-anna', 'test-ben'] as const;
export type Person = Readonly<{ id: typeof accounts[number] }>;
export const sessionCookie = 'office_test_session';
export const sessionLifetime = 8 * 60 * 60;

function secret() {
  const { NODE_ENV, OFFICE_TEST_ACCOUNTS, OFFICE_SESSION_SECRET } = process.env;
  if ((NODE_ENV === 'development' || NODE_ENV === 'test') &&
      OFFICE_TEST_ACCOUNTS === '1' && OFFICE_SESSION_SECRET &&
      OFFICE_SESSION_SECRET.length >= 32) return OFFICE_SESSION_SECRET;
}

export function testAccountsEnabled() {
  return Boolean(secret());
}

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(payload: string, key: string) {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function signIn(name: unknown, password: unknown) {
  const key = secret();
  const id = accounts.find(account => account === name);
  if (!key || !id || typeof password !== 'string') return null;
  const expected = id === 'test-anna' ? process.env.OFFICE_ANNA_PASSWORD : process.env.OFFICE_BEN_PASSWORD;
  if (!expected || !equal(password, expected)) return null;

  const payload = `${id}.${Date.now() + sessionLifetime * 1000}`;
  return `${payload}.${signature(payload, key)}`;
}

export function identify(token: string | undefined): Person | null {
  const key = secret();
  if (!key || !token) return null;
  const [name, expiry, proof, ...extra] = token.split('.');
  const id = accounts.find(account => account === name);
  if (!id || !expiry || !proof || extra.length || !/^\d+$/.test(expiry) ||
      Number(expiry) <= Date.now() || !equal(proof, signature(`${name}.${expiry}`, key))) return null;
  return { id };
}
