import { z } from 'zod';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireAdmin } from './auth.server';

export type ContentItem = {
  id: string; title: string; section: string; ministry: string; summary: string;
  body: string; imageUrl: string; eventDate: string; published: boolean; colour: string;
  images: string[]; videos: string[];
} & Record<WordPart, string>;

export const WORD_PARTS = [
  ['mainScripture', 'Main Scripture'], ['supportingScripture', 'Supporting Scripture'], ['introduction', 'Introduction'],
  ['wordExplanation', 'Word Explanation'], ['keyLessonsAndApplication', 'Key Lessons and Application'],
  ['declarationAndPrayer', 'Declaration and Prayer'], ['furtherReading', 'Further Reading'],
] as const;
export type WordPart = (typeof WORD_PARTS)[number][0];

const FIELDS = ['title', 'section', 'ministry', 'summary', 'body', 'imageUrl', 'eventDate', 'published', 'colour', 'media', ...WORD_PARTS.map(p => p[0])] as const;
type Row = { id: string } & Partial<Record<(typeof FIELDS)[number], unknown>>;
const parseMedia = (raw: unknown, imageUrl: string) => {
  try { const m = JSON.parse(String(raw || '{}')); return { images: Array.isArray(m.images) && m.images.length ? m.images : imageUrl ? [imageUrl] : [], videos: Array.isArray(m.videos) ? m.videos : [] }; }
  catch { return { images: imageUrl ? [imageUrl] : [], videos: [] }; }
};
const toItem = (r: Row): ContentItem => ({
  ...parseMedia(r.media, String(r.imageUrl ?? '')),
  id: r.id,
  title: String(r.title ?? ''),
  section: String(r.section ?? ''),
  ministry: String(r.ministry ?? ''),
  summary: String(r.summary ?? ''),
  body: String(r.body ?? ''),
  imageUrl: String(r.imageUrl ?? ''),
  eventDate: String(r.eventDate ?? ''),
  published: Boolean(r.published),
  colour: String(r.colour ?? ''),
  ...(Object.fromEntries(WORD_PARTS.map(([k]) => [k, String(r[k] ?? '')])) as Record<WordPart, string>),
});

export const listSectionContent = publicFn({ method: 'GET', description: 'Published content for one church section' })
  .validator(z.object({ section: z.string() }))
  .handler(async ({ data }) => {
    const { records } = await zite.churchContent.findAll({
      filters: { section: data.section, published: true }, fields: [...FIELDS], limit: 200,
    });
    return records.map(toItem).sort((a, b) => (b.eventDate || '').localeCompare(a.eventDate || ''));
  });

export const getContent = publicFn({ method: 'GET', description: 'One published content item' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const r = await zite.churchContent.findOne({ id: data.id, fields: [...FIELDS] }).catch(() => null);
    return r && r.published ? toItem(r) : null;
  });

export const listAllContent = publicFn({ method: 'POST', description: 'All content including drafts (admins)' })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    const { records } = await zite.churchContent.findAll({ fields: [...FIELDS], limit: 1000 });
    return records.map(toItem);
  });

const contentInput = z.object({
  title: z.string().min(1), section: z.string().min(1), ministry: z.string(),
  body: z.string(), images: z.array(z.string()).max(4), videos: z.array(z.string()).max(2), eventDate: z.string(), published: z.boolean(), colour: z.string(),
  ...(Object.fromEntries(WORD_PARTS.map(([k]) => [k, z.string()])) as Record<WordPart, z.ZodString>),
});

export const saveContent = publicFn({ method: 'POST', description: 'Creates or updates a content item (admins)' })
  .validator(z.object({ token: z.string(), id: z.string().optional(), item: contentInput }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    const { ministry, eventDate, images, videos, ...rest } = data.item;
    const isWord = data.item.section === 'Word & Worship';
    const record = {
      ...rest,
      // Word & Worship posts show their parts in order, without the part headings, as the public text.
      body: isWord ? WORD_PARTS.map(([k]) => data.item[k].trim()).filter(Boolean).join('\n\n') : rest.body,
      ministry: data.item.section === 'Ministries' && ministry ? ministry : undefined,
      eventDate: eventDate || undefined,
      imageUrl: images[0] || '',
      media: JSON.stringify({ images, videos }),
    };
    if (data.id) await zite.churchContent.update({ id: data.id, record });
    else await zite.churchContent.create({ record });
  });

export const deleteContent = publicFn({ method: 'POST', description: 'Deletes a content item (admins)' })
  .validator(z.object({ token: z.string(), id: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin(data.token);
    await zite.churchContent.delete({ id: data.id });
  });
