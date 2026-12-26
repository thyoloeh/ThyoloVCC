import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { findMember, requireMember } from './member.server';

export const REACTIONS = ['Amen', 'Love', 'Praying', 'Praise'] as const;
const first = (v: string | string[] | undefined) => [v ?? []].flat()[0];

export const getEngagement = publicFn({ method: 'POST', description: 'Comments and reactions on one post' })
  .validator(z.object({ contentId: z.string(), token: z.string() }))
  .handler(async ({ data }) => {
    const [me, comments, reactions] = await Promise.all([
      findMember(data.token),
      zite.comments.findAll({ filters: { content: data.contentId }, fields: ['text', 'member', 'postedAt'], limit: 500 }),
      zite.reactions.findAll({ filters: { content: data.contentId }, fields: ['reaction', 'member'], limit: 2000 }),
    ]);
    const memberIds = [...new Set(comments.records.map(c => first(c.member)).filter(Boolean) as string[])];
    const members = memberIds.length
      ? (await zite.members.findAll({ filters: { id: { in: memberIds } }, fields: ['name'], limit: 500 })).records
      : [];
    const names = new Map(members.map(m => [m.id, m.name ?? 'Member']));
    const counts = Object.fromEntries(REACTIONS.map(r => [r, 0])) as Record<string, number>;
    let mine: string | null = null;
    for (const r of reactions.records) {
      if (r.reaction) counts[r.reaction] = (counts[r.reaction] ?? 0) + 1;
      if (me && first(r.member) === me.id) mine = r.reaction ?? null;
    }
    return {
      me,
      counts,
      mine,
      comments: comments.records
        .map(c => ({ id: c.id, text: c.text ?? '', postedAt: c.postedAt ?? '', author: names.get(first(c.member) ?? '') ?? 'Member', isMine: !!me && first(c.member) === me.id }))
        .sort((a, b) => a.postedAt.localeCompare(b.postedAt)),
    };
  });

export const addComment = publicFn({ method: 'POST', description: 'Posts a comment on a post (members)' })
  .validator(z.object({ token: z.string(), contentId: z.string(), text: z.string().trim().min(1).max(1000) }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    await zite.comments.create({ record: { text: data.text, content: data.contentId, member: me.id } });
  });

export const deleteComment = publicFn({ method: 'POST', description: "Deletes the member's own comment" })
  .validator(z.object({ token: z.string(), id: z.string() }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const c = await zite.comments.findOne({ id: data.id, fields: ['member'] });
    if (!c || first(c.member) !== me.id) throw new ZiteError('NOT_FOUND', 'Comment not found');
    await zite.comments.delete({ id: c.id });
  });

export const react = publicFn({ method: 'POST', description: 'Sets or removes a member reaction on a post' })
  .validator(z.object({ token: z.string(), contentId: z.string(), reaction: z.enum(REACTIONS) }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const key = `${data.contentId}:${me.id}`;
    const existing = await zite.reactions.findOne({ filters: { key }, fields: ['reaction'] });
    if (existing && existing.reaction === data.reaction) await zite.reactions.delete({ id: existing.id });
    else await zite.reactions.bulkCreate({ records: [{ key, reaction: data.reaction, content: data.contentId, member: me.id }], matchOn: ['key'] });
  });
