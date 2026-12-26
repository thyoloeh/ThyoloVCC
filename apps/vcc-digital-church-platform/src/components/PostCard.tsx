import { Link } from '@tanstack/react-router';
import { CalendarDays } from 'lucide-react';
import type { ContentItem } from '../lib/content.functions';

const fmt = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/** A post card: photo with the title laid over it and the summary below, or a colour block when there's no photo. */
export function PostCard({ item, large }: { item: ContentItem; large?: boolean }) {
  const colour = item.colour || 'hsl(var(--primary))';
  return (
    <Link to="/content/$id" params={{ id: item.id }} className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className={`relative overflow-hidden ${large ? 'aspect-[16/10]' : 'aspect-[4/3]'}`} style={item.imageUrl ? undefined : { background: `linear-gradient(135deg, ${colour}, hsl(var(--primary)))` }}>
        {item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
          <span className="mb-1.5 inline-block rounded-full bg-accent px-2 py-0.5 text-[10px] sm:mb-2 sm:px-2.5 sm:text-[11px] font-semibold uppercase tracking-wide text-accent-foreground">{item.ministry || item.section}</span>
          <h3 className={`font-bold leading-snug text-white drop-shadow ${large ? 'text-xl sm:text-3xl' : 'text-sm sm:text-lg'} line-clamp-3`}>{item.title}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {item.eventDate && <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />{fmt(item.eventDate)}</p>}
        <p className="line-clamp-2 text-xs text-foreground/75 sm:line-clamp-3 sm:text-sm">{item.body || item.summary}</p>
        <span className="mt-auto pt-2 text-xs font-semibold sm:pt-3 sm:text-sm text-primary">Read more →</span>
      </div>
    </Link>
  );
}
