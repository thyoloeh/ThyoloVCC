import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PageShell } from '../components/ChurchHeader';
import { PostCard } from '../components/PostCard';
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
      <div className="mb-5 flex items-center gap-3 border-b border-border pb-4 sm:mb-8 sm:gap-4 sm:pb-6">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl sm:h-14 sm:w-14 bg-primary/10 text-primary"><Icon className="h-7 w-7" /></div>
        <div><h1 className="text-2xl font-bold text-primary sm:text-4xl">{s.title}</h1><p className="text-muted-foreground">{s.blurb}</p></div>
      </div>
      {s.slug === 'about' && (
        <div className="mb-8 max-w-3xl rounded-2xl border-l-4 border-accent bg-card p-6 font-serif text-lg leading-relaxed shadow-sm">{ABOUT_TEXT}</div>
      )}
      {s.slug === 'ministries' && (
        <div className="-mx-3 mb-4 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {['', ...MINISTRIES].map(m => (
            <button key={m || 'all'} onClick={() => setMinistry(m)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${ministry === m ? 'bg-primary text-primary-foreground' : 'bg-card text-primary ring-1 ring-border'}`}>
              {m || 'All'}
            </button>
          ))}
        </div>
      )}
      {items.length === 0 ? (s.slug === "about" ? null :
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">Nothing posted here yet. Check back soon.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {items.map(i => <PostCard key={i.id} item={i} />)}
        </div>
      )}
    </PageShell>
  );
}
