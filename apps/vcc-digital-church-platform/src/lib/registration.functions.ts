import { z } from 'zod';
import { publicFn } from 'zitejs/start';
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

export const getMyRegistration = publicFn({ method: 'POST', description: "The signed-in member's registration form" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const r = await zite.memberRegistrations.findOne({ filters: { memberKey: me.id }, fields: [...FIELDS] });
    return { me, registration: r ? toReg(r) : null };
  });

const regInput = z.object({
  fullName: z.string().trim().min(2), sex: z.enum(['Male', 'Female']), currentDistrict: z.string().min(1),
  dateOfBirth: z.string().min(1), contactNumber: z.string().min(1), currentVillage: z.string().trim().min(1),
  nearestLandmark: z.string().trim(), homeCell: z.string().trim(), homeDistrict: z.string().min(1),
  homeVillage: z.string().trim().min(1), nextOfKinName: z.string().trim().min(1), nextOfKinPhone: z.string().min(1),
});

export const submitRegistration = publicFn({ method: 'POST', description: 'Submits or updates the member registration form' })
  .validator(z.object({ token: z.string(), form: regInput }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    await zite.memberRegistrations.bulkCreate({
      records: [{ ...data.form, memberKey: me.id, member: me.id }],
      matchOn: ['memberKey'],
    });
  });

export const listRegistrations = publicFn({ method: 'POST', description: 'All member registrations (admins)' })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    const { records } = await zite.memberRegistrations.findAll({ fields: [...FIELDS], limit: 2000 });
    return records.map(toReg).sort((a, b) => a.fullName.localeCompare(b.fullName));
  });
