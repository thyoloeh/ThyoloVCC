import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';

const ITERATIONS = 100000;
const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => new Uint8Array(hex.match(/.{2}/g)!.map(h => parseInt(h, 16)));

async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256);
  return toHex(bits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${toHex(salt)}:${await derive(password, salt)}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  return (await derive(password, fromHex(salt))) === hash;
}

/** Accepts 0999…, 999… or +265999… and returns +265 followed by 9 digits. */
export function normalizePhone(input: string) {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('265')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 9) throw new ZiteError('BAD_REQUEST', 'Enter a valid Malawi phone number (9 digits after +265)');
  return `+265${digits}`;
}

export type AdminView = { id: string; name: string; phone: string; role: string; active: boolean };
export const toAdminView = (a: { id: string; name?: string; phone?: string; role?: string; active?: boolean }): AdminView => ({
  id: a.id,
  name: a.name ?? '',
  phone: a.phone ?? '',
  role: a.role ?? 'Admin',
  active: Boolean(a.active),
});

export async function requireAdmin(token: string, superOnly = false) {
  if (!token) throw new ZiteError('UNAUTHORIZED', 'Please sign in');
  const session = await zite.adminSessions.findOne({ filters: { token }, fields: ['administrator', 'expiresAt'] });
  if (!session || !session.expiresAt || new Date(session.expiresAt) < new Date()) {
    throw new ZiteError('UNAUTHORIZED', 'Your session has expired. Please sign in again');
  }
  const adminId = [session.administrator ?? []].flat()[0];
  const admin = adminId ? await zite.administrators.findOne({ id: adminId, fields: ['name', 'phone', 'role', 'active'] }) : null;
  if (!admin || !admin.active) throw new ZiteError('UNAUTHORIZED', 'Your account is not active');
  if (superOnly && admin.role !== 'Super Admin') throw new ZiteError('FORBIDDEN', 'Only the super admin can do this');
  return toAdminView(admin);
}
