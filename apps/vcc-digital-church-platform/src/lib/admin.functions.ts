import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { hashPassword, normalizePhone, requireAdmin, toAdminView, verifyPassword } from './auth.server';

const tokenSchema = z.object({ token: z.string() });

export const adminLogin = publicFn({ method: 'POST', description: 'Signs an administrator in with phone and password' })
  .validator(z.object({ phone: z.string(), password: z.string() }))
  .handler(async ({ data }) => {
    const phone = normalizePhone(data.phone);
    const admin = await zite.administrators.findOne({ filters: { phone }, fields: ['name', 'phone', 'role', 'active', 'passwordHash'] });
    if (!admin || !admin.passwordHash || !(await verifyPassword(data.password, admin.passwordHash))) {
      throw new ZiteError('UNAUTHORIZED', 'Incorrect phone number or password');
    }
    if (!admin.active) throw new ZiteError('FORBIDDEN', 'This account has been deactivated');
    const token = crypto.randomUUID() + crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
    await zite.adminSessions.create({ record: { token, administrator: admin.id, expiresAt } });
    return { token, admin: toAdminView(admin) };
  });

export const adminMe = publicFn({ method: 'POST', description: 'Returns the signed-in administrator' })
  .validator(tokenSchema)
  .handler(async ({ data }) => requireAdmin(data.token));

export const adminLogout = publicFn({ method: 'POST', description: 'Ends an administrator session' })
  .validator(tokenSchema)
  .handler(async ({ data }) => {
    const s = await zite.adminSessions.findOne({ filters: { token: data.token }, fields: ['token'] });
    if (s) await zite.adminSessions.delete({ id: s.id });
  });

export const listAdmins = publicFn({ method: 'POST', description: 'Lists administrator accounts (super admin)' })
  .validator(tokenSchema)
  .handler(async ({ data }) => {
    await requireAdmin(data.token, true);
    const { records } = await zite.administrators.findAll({ fields: ['name', 'phone', 'role', 'active'], limit: 500 });
    return records.map(toAdminView).sort((a, b) => a.name.localeCompare(b.name));
  });

export const createAdmin = publicFn({ method: 'POST', description: 'Creates an administrator account (super admin)' })
  .validator(z.object({ token: z.string(), name: z.string().min(2), phone: z.string(), password: z.string().min(6) }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token, true);
    const phone = normalizePhone(data.phone);
    const existing = await zite.administrators.findOne({ filters: { phone }, fields: ['phone'] });
    if (existing) throw new ZiteError('CONFLICT', 'An administrator with this phone number already exists');
    await zite.administrators.create({
      record: { name: data.name.trim(), phone, passwordHash: await hashPassword(data.password), role: 'Admin', active: true },
    });
  });

export const updateAdmin = publicFn({ method: 'POST', description: 'Activates, deactivates or resets an administrator (super admin)' })
  .validator(z.object({ token: z.string(), id: z.string(), active: z.boolean().optional(), password: z.string().min(6).optional() }))
  .handler(async ({ data }) => {
    const me = await requireAdmin(data.token, true);
    if (data.id === me.id && data.active === false) throw new ZiteError('BAD_REQUEST', 'You cannot deactivate yourself');
    const record: { active?: boolean; passwordHash?: string } = {};
    if (data.active !== undefined) record.active = data.active;
    if (data.password) record.passwordHash = await hashPassword(data.password);
    await zite.administrators.update({ id: data.id, record });
  });

export const deleteAdmin = publicFn({ method: 'POST', description: 'Deletes an administrator account (super admin)' })
  .validator(z.object({ token: z.string(), id: z.string() }))
  .handler(async ({ data }) => {
    const me = await requireAdmin(data.token, true);
    if (data.id === me.id) throw new ZiteError('BAD_REQUEST', 'You cannot delete your own account');
    await zite.administrators.delete({ id: data.id });
  });
