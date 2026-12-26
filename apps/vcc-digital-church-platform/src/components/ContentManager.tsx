import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { ContentDialog } from './ContentDialog';
import { deleteContent, listAllContent, type ContentItem } from '../lib/content.functions';
import { SECTIONS } from '../lib/sections';
import { getToken } from '../lib/session';

const PAGE = 15;

export function ContentManager() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [section, setSection] = useState('all');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<{ item: ContentItem | null; key: number } | null>(null);
  const [toDelete, setToDelete] = useState<ContentItem | null>(null);
  const { data = [], isLoading } = useQuery({ queryKey: ['churchContent', 'admin'], queryFn: () => listAllContent({ data: { token: getToken() } }) });
  const remove = useMutation({
    mutationFn: (id: string) => deleteContent({ data: { token: getToken(), id } }),
    onSuccess: () => { toast.success('Deleted'); return qc.invalidateQueries({ queryKey: ['churchContent'] }); },
    onError: e => toast.error(e.message),
  });
  const filtered = useMemo(() => data
    .filter(i => (section === 'all' || i.section === section) && i.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.eventDate || '').localeCompare(a.eventDate || '')), [data, search, section]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search posts" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} /></div>
        <Select value={section} onValueChange={v => { setSection(v); setPage(0); }}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All sections</SelectItem>{SECTIONS.map(s => <SelectItem key={s.name} value={s.name}>{s.title}</SelectItem>)}</SelectContent>
        </Select>
        <Button onClick={() => setEditing({ item: null, key: Date.now() })}><Plus className="h-4 w-4" /> New post</Button>
      </div>
      {isLoading ? <Skeleton className="h-40" /> : shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">No posts yet. Add the first one.</p>
      ) : shown.map(i => (
        <div key={i.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3" style={i.colour ? { borderLeft: `5px solid ${i.colour}` } : undefined}>
          {i.imageUrl ? <img src={i.imageUrl} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" /> : <div className="h-12 w-12 shrink-0 rounded-md bg-muted" />}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{i.title}</p>
            <p className="truncate text-xs text-muted-foreground">{i.section}{i.ministry && ` · ${i.ministry}`}{i.eventDate && ` · ${i.eventDate}`}</p>
          </div>
          {!i.published && <Badge variant="secondary">Draft</Badge>}
          <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setEditing({ item: i, key: Date.now() })}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => setToDelete(i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ))}
      {pages > 1 && <div className="flex items-center justify-center gap-3 text-sm">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
        Page {page + 1} of {pages}
        <Button variant="outline" size="sm" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
      </div>}
      {editing && <ContentDialog key={editing.key} item={editing.item} open onOpenChange={o => !o && setEditing(null)} />}
      <AlertDialog open={!!toDelete} onOpenChange={o => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete "{toDelete?.title}"?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => toDelete && remove.mutate(toDelete.id)}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
