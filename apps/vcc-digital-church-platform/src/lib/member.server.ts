import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';

export async function createMemberSession(memberId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString();
  await zite.memberSessions.create({ record: { token, member: memberId, expiresAt } });
  return token;
}

export async function findMember(token: string) {
  if (!token) return null;
  const s = await zite.memberSessions.findOne({ filters: { token }, fields: ['member', 'expiresAt'] });
  if (!s || !s.expiresAt || new Date(s.expiresAt) < new Date()) return null;
  const id = [s.member ?? []].flat()[0];
  const m = id ? await zite.members.findOne({ id, fields: ['name', 'active'] }) : null;
  return m && m.active ? { id: m.id, name: m.name ?? '' } : null;
}

export async function requireMember(token: string) {
  const m = await findMember(token);
  if (!m) throw new ZiteError('UNAUTHORIZED', 'Please sign in to continue');
  return m;
}
