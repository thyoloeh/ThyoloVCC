import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { findMember, requireMember } from './member.server';

export const REACTIONS = ['👍', '🙏', '❤️', '🙌', '🔥', '😊', '😮'] as const;
const first = (v: string | string[] | undefined) => [v ?? []].flat()[0];
type Counts = Record<string, number>;

export type FeedComment = {
  id: string; text: string; postedAt: string; author: string; isMine: boolean;
  parentId: string; counts: Counts; mine: string | null;
};

export const getEngagement = publicFn({ method: 'POST', description: 'Comments, replies and reactions on one post' })
  .validator(z.object({ contentId: z.string(), token: z.string() }))
  .handler(async ({ data }) => {
    const [me, comments, reactions] = await Promise.all([
      findMember(data.token),
      zite.comments.findAll({ filters: { content: data.contentId }, fields: ['text', 'member', 'postedAt', 'parentId'], limit: 1000 }),
      zite.reactions.findAll({ filters: { content: data.contentId }, fields: ['reaction', 'member', 'commentId'], limit: 2000 }),
    ]);
    const memberIds = [...new Set(comments.records.map(c => first(c.member)).filter(Boolean) as string[])];
    const members = memberIds.length
      ? (await zite.members.findAll({ filters: { id: { in: memberIds } }, fields: ['name'], limit: 1000 })).records
      : [];
    const names = new Map(members.map(m => [m.id, m.name ?? 'Member']));

    const byTarget = new Map<string, { counts: Counts; mine: string | null }>();
    for (const r of reactions.records) {
      const target = r.commentId || 'post';
      const entry = byTarget.get(target) ?? { counts: {}, mine: null };
      if (r.reaction) entry.counts[r.reaction] = (entry.counts[r.reaction] ?? 0) + 1;
      if (me && first(r.member) === me.id) entry.mine = r.reaction ?? null;
      byTarget.set(target, entry);
    }
    const post = byTarget.get('post') ?? { counts: {}, mine: null };
    const list: FeedComment[] = comments.records
      .map(c => ({
        id: c.id, text: c.text ?? '', postedAt: c.postedAt ?? '', parentId: c.parentId ?? '',
        author: names.get(first(c.member) ?? '') ?? 'Member', isMine: !!me && first(c.member) === me.id,
        ...(byTarget.get(c.id) ?? { counts: {}, mine: null }),
      }))
      .sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    return { me, counts: post.counts, mine: post.mine, comments: list };
  });

export const addComment = publicFn({ method: 'POST', description: 'Posts a comment or reply on a post (members)' })
  .validator(z.object({ token: z.string(), contentId: z.string(), text: z.string().trim().min(1).max(1000), parentId: z.string().optional() }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    await zite.comments.create({ record: { text: data.text, content: data.contentId, member: me.id, parentId: data.parentId || undefined } });
  });

export const deleteComment = publicFn({ method: 'POST', description: "Deletes the member's own comment" })
  .validator(z.object({ token: z.string(), id: z.string() }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const c = await zite.comments.findOne({ id: data.id, fields: ['member'] });
    if (!c || first(c.member) !== me.id) throw new ZiteError('NOT_FOUND', 'Comment not found');
    await zite.comments.delete({ id: c.id });
  });

export const react = publicFn({ method: 'POST', description: 'Sets or removes a member emoji reaction on a post or comment' })
  .validator(z.object({ token: z.string(), contentId: z.string(), commentId: z.string().optional(), reaction: z.enum(REACTIONS) }))
  .handler(async ({ data }) => {
    const me = await requireMember(data.token);
    const key = `${data.commentId ? `c:${data.commentId}` : data.contentId}:${me.id}`;
    const existing = await zite.reactions.findOne({ filters: { key }, fields: ['reaction'] });
    if (existing && existing.reaction === data.reaction) await zite.reactions.delete({ id: existing.id });
    else await zite.reactions.bulkCreate({
      records: [{ key, reaction: data.reaction, content: data.contentId, member: me.id, commentId: data.commentId ?? '' }],
      matchOn: ['key'],
    });
  });
