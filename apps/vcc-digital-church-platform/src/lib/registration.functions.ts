import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireMember } from './member.server';
import { requireAdmin } from './auth.server';
import type { Registration } from './districts';

const FIELDS = ['fullName', 'sex', 'currentDistrict', 'dateOfBirth', 'contactNumber', 'currentVillage', 'nearestLandmark',
  'homeCell', 'homeDistrict', 'homeVillage', 'nextOfKinName', 'nextOfKinPhone', 'lastSubmitted'] as const;

const toReg = (r: { id: string } & Partial<Record<(typeof FIELDS)[number], string>>): Registration => ({
  id: r.id, fullName: r.fullName ?? '', sex: r.sex ?? '', currentDistrict: r.currentDistrict ?? '', dateOfBirth: r.dateOfBirth ?? '',
  contactNumber: r.contactNumber ?? '', currentVillage: r.currentVillage ?? '', nearestLandmark: r.nearestLandmark ?? '',
  homeCell: r.homeCell ?? '', homeDistrict: r.homeDistrict ?? '', homeVillage: r.homeVillage ?? '',
  nextOfKinName: r.nextOfKinName ?? '', nextOfKinPhone: r.nextOfKinPhone ?? '', lastSubmitted: r.lastSubmitted ?? '',
});

export const getMyRegistrations = publicFn({ method: 'POST', description: "Registration forms the signed-in member submitted" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const { records } = await zite.memberRegistrations.findAll({ filters: { memberKey: me.id }, fields: [...FIELDS], limit: 200 });
    return { me, registrations: records.map(toReg).sort((x, y) => (y.lastSubmitted ?? '').localeCompare(x.lastSubmitted ?? '')) };
  });

const regInput = z.object({
  fullName: z.string().trim().min(2), sex: z.enum(['Male', 'Female']), currentDistrict: z.string().min(1),
  dateOfBirth: z.string().min(1), contactNumber: z.string().min(1), currentVillage: z.string().trim().min(1),
  nearestLandmark: z.string().trim(), homeCell: z.string().trim(), homeDistrict: z.string().min(1),
  homeVillage: z.string().trim().min(1), nextOfKinName: z.string().trim().min(1), nextOfKinPhone: z.string().min(1),
});

export const submitRegistration = publicFn({ method: 'POST', description: 'Submits a new registration form or updates one the member submitted' })
  .validator(z.object({ token: z.string(), id: z.string().optional(), form: regInput }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    if (data.id) {
      const r = await zite.memberRegistrations.findOne({ id: data.id, fields: ['memberKey'] }).catch(() => null);
      if (!r || r.memberKey !== me.id) throw new ZiteError('NOT_FOUND', 'Form not found');
      await zite.memberRegistrations.update({ id: data.id, record: data.form });
    } else {
      await zite.memberRegistrations.create({ record: { ...data.form, memberKey: me.id, member: me.id } });
    }
  });

export const listRegistrations = publicFn({ method: 'POST', description: 'All member registrations (admins)' })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    const { records } = await zite.memberRegistrations.findAll({ fields: [...FIELDS], limit: 2000 });
    return records.map(toReg).sort((a, b) => a.fullName.localeCompare(b.fullName));
  });

export const adminUpdateRegistration = publicFn({ method: 'POST', description: 'Updates any submitted registration form (admins)' })
  .validator(z.object({ token: z.string(), id: z.string(), form: regInput }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    await zite.memberRegistrations.update({ id: data.id, record: data.form });
  });
