import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parse } from 'date-fns';
import { ImagePlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Switch } from '@project/components/ui/switch';
import { Textarea } from '@project/components/ui/textarea';
import { saveContent, WORD_PARTS, type ContentItem, type WordPart } from '../lib/content.functions';
import { MINISTRIES, SECTIONS } from '../lib/sections';
import { getToken } from '../lib/session';

const blankParts = Object.fromEntries(WORD_PARTS.map(([k]) => [k, ''])) as Record<WordPart, string>;
const empty = { ...blankParts, title: '', section: 'Events & Updates', ministry: '', body: '', imageUrl: '', eventDate: '', published: true, colour: '' };
const COLOURS = ['#1e3a8a', '#2563eb', '#0891b2', '#16a34a', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#7c3aed', '#475569'];

export function ContentDialog({ item, open, onOpenChange }: { item: ContentItem | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const { upload, isUploading } = useUpload();
  const [form, setForm] = useState(() => (item ? { ...item } : empty));
  const [error, setError] = useState('');
  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setForm(f => ({ ...f, [k]: v }));
  const save = useMutation({
    mutationFn: () => saveContent({ data: { token: getToken(), id: item?.id, item: {
      ...(Object.fromEntries(WORD_PARTS.map(([k]) => [k, form[k]])) as Record<WordPart, string>),
      title: form.title, section: form.section, ministry: form.ministry,
      body: form.body, imageUrl: form.imageUrl, eventDate: form.eventDate, published: form.published, colour: form.colour } } }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['churchContent'] }); toast.success('Saved'); onOpenChange(false); },
    onError: e => toast.error(e.message),
  });
  const onFile = async (f?: File) => {
    if (!f) return;
    try { set('imageUrl', (await upload(f)).url); } catch { toast.error('Image upload failed'); }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{item ? 'Edit post' : 'New post'}</DialogTitle></DialogHeader>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (!form.title.trim()) { setError('Title is required'); return; } setError(''); save.mutate(); }}>
          <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => set('title', e.target.value)} />{error && <p className="text-xs text-destructive">{error}</p>}</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><Label>Section</Label>
              <Select value={form.section} onValueChange={v => set('section', v)}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SECTIONS.map(s => <SelectItem key={s.name} value={s.name}>{s.title}</SelectItem>)}</SelectContent></Select></div>
            {form.section === 'Ministries' && <div className="space-y-1"><Label>Ministry</Label>
              <Select value={form.ministry || undefined} onValueChange={v => set('ministry', v)}><SelectTrigger><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>{MINISTRIES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>}
          </div>
          <div className="space-y-1"><Label>Date (optional)</Label>
            <DatePicker value={form.eventDate ? parse(form.eventDate, 'yyyy-MM-dd', new Date()) : undefined}
              onChange={d => set('eventDate', d ? format(d, 'yyyy-MM-dd') : '')} /></div>
          {form.section === 'Word & Worship' ? (
            <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">These headings are only for you. Readers see the text in this order, without the headings.</p>
              {WORD_PARTS.map(([k, label], i) => (
                <div key={k} className="space-y-1"><Label>{i + 1}. {label}</Label>
                  <Textarea rows={k === 'wordExplanation' || k === 'keyLessonsAndApplication' ? 5 : 3} value={form[k]} onChange={e => set(k, e.target.value)} /></div>
              ))}
            </div>
          ) : (
            <div className="space-y-1"><Label>Full text</Label><Textarea rows={6} value={form.body} onChange={e => set('body', e.target.value)} /></div>
          )}
          <div className="space-y-1"><Label>Image</Label>
            {form.imageUrl && <img src={form.imageUrl} alt="" className="h-32 w-full rounded-md object-cover" />}
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {form.imageUrl ? 'Replace image' : 'Upload image'}
              <input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
            </label></div>
          <div className="space-y-1"><Label>Colour</Label>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => set('colour', '')} className={`h-8 rounded-full border px-3 text-xs ${!form.colour ? 'ring-2 ring-primary' : ''}`}>None</button>
              {COLOURS.map(c => (
                <button key={c} type="button" aria-label={c} onClick={() => set('colour', c)} style={{ backgroundColor: c }}
                  className={`h-8 w-8 rounded-full ${form.colour === c ? 'ring-2 ring-offset-2 ring-foreground' : ''}`} />
              ))}
              <label className="relative h-8 w-8 cursor-pointer overflow-hidden rounded-full border bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" title="Custom colour">
                <input type="color" value={form.colour || '#1e3a8a'} onChange={e => set('colour', e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            </div></div>
          <label className="flex items-center gap-2 text-sm"><Switch checked={form.published} onCheckedChange={v => set('published', v)} /> Published (visible to everyone)</label>
          <Button type="submit" className="w-full" disabled={save.isPending || isUploading}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
