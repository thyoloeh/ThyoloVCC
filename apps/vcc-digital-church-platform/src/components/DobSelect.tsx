import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Day / Month / Year dropdowns. Value is a YYYY-MM-DD string, or '' until all three are picked. */
export function DobSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [y = '', m = '', d = ''] = value ? value.split('-') : [];
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 110 }, (_, i) => String(thisYear - i));
  const daysIn = y && m ? new Date(Number(y), Number(m), 0).getDate() : 31;
  const days = Array.from({ length: daysIn }, (_, i) => String(i + 1).padStart(2, '0'));

  const update = (next: { y?: string; m?: string; d?: string }) => {
    const ny = next.y ?? y, nm = next.m ?? m;
    let nd = next.d ?? d;
    if (ny && nm && nd && Number(nd) > new Date(Number(ny), Number(nm), 0).getDate()) nd = '';
    onChange([ny, nm, nd].join('-'));
  };

  return (
    <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
      <Select value={d || undefined} onValueChange={v => update({ d: v })}>
        <SelectTrigger><SelectValue placeholder="Day" /></SelectTrigger>
        <SelectContent>{days.map(x => <SelectItem key={x} value={x}>{Number(x)}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={m || undefined} onValueChange={v => update({ m: v })}>
        <SelectTrigger><SelectValue placeholder="Month" /></SelectTrigger>
        <SelectContent>{MONTHS.map((x, i) => <SelectItem key={x} value={String(i + 1).padStart(2, '0')}>{x}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={y || undefined} onValueChange={v => update({ y: v })}>
        <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
        <SelectContent>{years.map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

export const isFullDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
