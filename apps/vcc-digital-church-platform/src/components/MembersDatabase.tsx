import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Pencil, Search } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { REG_COLUMNS, type Registration } from '../lib/districts';
import { adminUpdateRegistration, listRegistrations } from '../lib/registration.functions';
import { getToken } from '../lib/session';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { RegForm } from './RegForm';

const FILTERS: [keyof Registration, string][] = [['sex', 'Sex'], ['currentDistrict', 'Current district'], ['homeDistrict', 'Home district'], ['homeCell', 'Home cell']];
const PAGE = 25;

function age(dob: string) {
  if (!dob) return '';
  const d = new Date(dob); const n = new Date();
  return String(n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0));
}
function ageGroup(dob: string) {
  const a = Number(age(dob));
  if (!dob || isNaN(a)) return 'Unknown';
  return a < 13 ? 'Children (0–12)' : a < 20 ? 'Teens (13–19)' : a < 36 ? 'Youth (20–35)' : a < 60 ? 'Adults (36–59)' : 'Elders (60+)';
}
const tally = (rows: Registration[], fn: (r: Registration) => string) =>
  Object.entries(rows.reduce<Record<string, number>>((m, r) => { const k = fn(r) || 'Not given'; m[k] = (m[k] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);

function download(rows: Registration[]) {
  const cols = [...REG_COLUMNS, ['lastSubmitted', 'Last Submitted'] as [keyof Registration, string]];
  const esc = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.map(c => esc(c[1])).join(','), ...rows.map(r => cols.map(c => esc(String(r[c[0]] ?? ''))).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `vcc-members-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click(); URL.revokeObjectURL(url);
}

function Summary({ title, items }: { title: string; items: [string, number][] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{title}</p>
      <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
        {items.map(([k, n]) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{k}</span><span className="font-bold text-primary">{n}</span></li>)}
        {items.length === 0 && <li className="text-muted-foreground">—</li>}
      </ul>
    </div>
  );
}

export function MembersDatabase() {
  const { data = [], isLoading } = useQuery({ queryKey: ['memberRegistrations', 'admin'], queryFn: () => listRegistrations({ data: { token: getToken() } }) });
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [group, setGroup] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Registration | null>(null);
  const options = useMemo(() => Object.fromEntries(FILTERS.map(([k]) => [k, [...new Set(data.map(r => r[k] as string).filter(Boolean))].sort()])), [data]);
  const rows = useMemo(() => data.filter(r =>
    FILTERS.every(([k]) => !filters[k] || r[k] === filters[k]) && (group === 'all' || ageGroup(r.dateOfBirth) === group) &&
    [r.fullName, r.contactNumber, r.currentVillage, r.homeVillage].join(' ').toLowerCase().includes(search.toLowerCase())), [data, filters, group, search]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const setFilter = (k: string, v: string) => { setFilters(f => ({ ...f, [k]: v === 'all' ? '' : v })); setPage(0); };

  if (isLoading) return <Skeleton className="h-64" />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[180px] flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, phone, village" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} /></div>
        {FILTERS.map(([k, label]) => (
          <Select key={k} value={filters[k] || 'all'} onValueChange={v => setFilter(k, v)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All · {label}</SelectItem>{options[k].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
          </Select>
        ))}
        <Select value={group} onValueChange={v => { setGroup(v); setPage(0); }}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All ages</SelectItem>{['Children (0–12)', 'Teens (13–19)', 'Youth (20–35)', 'Adults (36–59)', 'Elders (60+)'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant="outline" onClick={() => download(rows)} disabled={!rows.length}><Download className="h-4 w-4" /> Download ({rows.length})</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl bg-primary p-3 text-primary-foreground"><p className="text-xs uppercase opacity-80">Members shown</p><p className="text-3xl font-bold">{rows.length}</p><p className="text-xs opacity-80">of {data.length} registered</p></div>
        <Summary title="By sex" items={tally(rows, r => r.sex)} />
        <Summary title="By age group" items={tally(rows, r => ageGroup(r.dateOfBirth))} />
        <Summary title="By current district" items={tally(rows, r => r.currentDistrict)} />
        <Summary title="By home cell" items={tally(rows, r => r.homeCell)} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader><TableRow>{REG_COLUMNS.map(([k, l]) => <TableHead key={k} className="whitespace-nowrap">{l}</TableHead>)}<TableHead>Age</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {rows.slice(page * PAGE, page * PAGE + PAGE).map(r => (
              <TableRow key={r.id}>{REG_COLUMNS.map(([k]) => <TableCell key={k} className="whitespace-nowrap">{r[k]}</TableCell>)}<TableCell>{age(r.dateOfBirth)}</TableCell><TableCell><Button size="sm" variant="ghost" onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /> Edit</Button></TableCell></TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={14} className="py-8 text-center text-muted-foreground">No members match these filters.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {pages > 1 && <div className="flex items-center justify-center gap-3 text-sm">
        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
        Page {page + 1} of {pages}
        <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
      </div>}
      <Dialog open={!!editing} onOpenChange={o => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader><DialogTitle>Edit registration</DialogTitle></DialogHeader>
          {editing && <RegForm key={editing.id} initial={editing} defaultName="" onDone={() => setEditing(null)}
            save={(form, id) => adminUpdateRegistration({ data: { token: getToken(), id: id!, form } })} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
