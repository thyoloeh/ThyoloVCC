import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { hashPassword, normalizePhone, verifyPassword } from './auth.server';
import { createMemberSession, requireMember } from './member.server';

const tokenSchema = z.object({ token: z.string() });

export const memberSignup = publicFn({ method: 'POST', description: 'Creates a member account for commenting and reacting' })
  .validator(z.object({ name: z.string().trim().min(2), phone: z.string(), password: z.string().min(6) }))
  .handler(async ({ data }) => {
    const phone = normalizePhone(data.phone);
    const existing = await zite.members.findOne({ filters: { phone }, fields: ['phone'] });
    if (existing) throw new ZiteError('CONFLICT', 'An account with this phone number already exists. Please sign in.');
    const m = await zite.members.create({
      record: { name: data.name.trim(), phone, passwordHash: await hashPassword(data.password), active: true },
    });
    return { token: await createMemberSession(m.id), member: { id: m.id, name: data.name.trim() } };
  });

export const memberLogin = publicFn({ method: 'POST', description: 'Signs a member in with phone and password' })
  .validator(z.object({ phone: z.string(), password: z.string() }))
  .handler(async ({ data }) => {
    const phone = normalizePhone(data.phone);
    const m = await zite.members.findOne({ filters: { phone }, fields: ['name', 'passwordHash', 'active'] });
    if (!m || !m.passwordHash || !(await verifyPassword(data.password, m.passwordHash))) {
      throw new ZiteError('UNAUTHORIZED', 'Incorrect phone number or password');
    }
    if (!m.active) throw new ZiteError('FORBIDDEN', 'This account has been deactivated');
    return { token: await createMemberSession(m.id), member: { id: m.id, name: m.name ?? '' } };
  });

export const memberMe = publicFn({ method: 'POST', description: 'Returns the signed-in member' })
  .validator(tokenSchema)
  .handler(async ({ data }) => requireMember(data.token));

export const memberLogout = publicFn({ method: 'POST', description: 'Ends a member session' })
  .validator(tokenSchema)
  .handler(async ({ data }) => {
    const s = await zite.memberSessions.findOne({ filters: { token: data.token }, fields: ['token'] });
    if (s) await zite.memberSessions.delete({ id: s.id });
  });
