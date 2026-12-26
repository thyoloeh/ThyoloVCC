import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { PageShell } from '../components/ChurchHeader';
import { Skeleton } from '@project/components/ui/skeleton';
import { listSectionContent } from '../lib/content.functions';
import { ABOUT_TEXT, MINISTRIES, sectionBySlug } from '../lib/sections';

const sectionQuery = (section: string) =>
  queryOptions({ queryKey: ['churchContent', 'section', section], queryFn: () => listSectionContent({ data: { section } }) });

export const Route = createFileRoute('/section/$slug')({
  loader: ({ context, params }) => {
    const s = sectionBySlug(params.slug);
    if (!s) throw notFound();
    return context.queryClient.query(sectionQuery(s.name));
  },
  head: ({ params }) => ({ meta: [{ title: `${sectionBySlug(params.slug)?.title ?? 'VCC'} · VCC` }] }),
  pendingComponent: () => <PageShell><div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div></PageShell>,
  notFoundComponent: () => <PageShell><p>Section not found. <Link to="/" className="text-primary underline">Go home</Link></p></PageShell>,
  component: SectionPage,
});

function SectionPage() {
  const { slug } = Route.useParams();
  const s = sectionBySlug(slug)!;
  const { data } = useSuspenseQuery(sectionQuery(s.name));
  const [ministry, setMinistry] = useState('');
  const items = ministry ? data.filter(i => i.ministry === ministry) : data;
  const Icon = s.icon;

  return (
    <PageShell>
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> Back to dashboard</Link>
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="h-6 w-6" /></div>
        <div><h2 className="text-2xl font-bold text-primary">{s.title}</h2><p className="text-sm text-muted-foreground">{s.blurb}</p></div>
      </div>
      {s.slug === 'about' && (
        <div className="mb-5 rounded-2xl border-l-4 border-accent bg-card p-5 text-base leading-relaxed shadow-md">{ABOUT_TEXT}</div>
      )}
      {s.slug === 'ministries' && (
        <div className="mb-4 flex flex-wrap gap-2">
          {['', ...MINISTRIES].map(m => (
            <button key={m || 'all'} onClick={() => setMinistry(m)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${ministry === m ? 'bg-primary text-primary-foreground' : 'bg-card text-primary ring-1 ring-border'}`}>
              {m || 'All'}
            </button>
          ))}
        </div>
      )}
      {items.length === 0 ? (s.slug === "about" ? null :
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">Nothing posted here yet. Check back soon.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map(i => (
            <Link key={i.id} to="/content/$id" params={{ id: i.id }} className="overflow-hidden rounded-2xl border border-border bg-card shadow-md transition hover:shadow-lg"
              style={i.colour ? { borderTop: `6px solid ${i.colour}`, backgroundColor: `${i.colour}14` } : undefined}>
              {i.imageUrl && <img src={i.imageUrl} alt="" className="h-40 w-full object-cover" />}
              <div className="p-4">
                {i.ministry && <span className="text-xs font-semibold uppercase text-accent-foreground/70">{i.ministry}</span>}
                <h3 className="text-lg font-bold text-primary" style={i.colour ? { color: i.colour } : undefined}>{i.title}</h3>
                {i.eventDate && <p className="flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />{i.eventDate}</p>}
                <p className="mt-1 line-clamp-3 text-sm text-foreground/80">{i.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
