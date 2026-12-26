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
import { saveContent, type ContentItem } from '../lib/content.functions';
import { MINISTRIES, SECTIONS } from '../lib/sections';
import { getToken } from '../lib/session';

const empty = { title: '', section: 'Events & Updates', ministry: '', summary: '', body: '', imageUrl: '', eventDate: '', published: true };

export function ContentDialog({ item, open, onOpenChange }: { item: ContentItem | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const { upload, isUploading } = useUpload();
  const [form, setForm] = useState(() => (item ? { ...item } : empty));
  const [error, setError] = useState('');
  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setForm(f => ({ ...f, [k]: v }));
  const save = useMutation({
    mutationFn: () => saveContent({ data: { token: getToken(), id: item?.id, item: {
      title: form.title, section: form.section, ministry: form.ministry, summary: form.summary,
      body: form.body, imageUrl: form.imageUrl, eventDate: form.eventDate, published: form.published } } }),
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
          <div className="space-y-1"><Label>Summary</Label><Textarea rows={2} value={form.summary} onChange={e => set('summary', e.target.value)} /></div>
          <div className="space-y-1"><Label>Full text</Label><Textarea rows={6} value={form.body} onChange={e => set('body', e.target.value)} /></div>
          <div className="space-y-1"><Label>Image</Label>
            {form.imageUrl && <img src={form.imageUrl} alt="" className="h-32 w-full rounded-md object-cover" />}
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {form.imageUrl ? 'Replace image' : 'Upload image'}
              <input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
            </label></div>
          <label className="flex items-center gap-2 text-sm"><Switch checked={form.published} onCheckedChange={v => set('published', v)} /> Published (visible to everyone)</label>
          <Button type="submit" className="w-full" disabled={save.isPending || isUploading}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
