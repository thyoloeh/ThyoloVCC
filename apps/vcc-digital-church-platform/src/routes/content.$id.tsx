import { ClientOnly, createFileRoute, Link, notFound, useRouter } from '@tanstack/react-router';
import { Engagement } from '../components/Engagement';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { PageShell } from '../components/ChurchHeader';
import { getContent, WORD_PARTS } from '../lib/content.functions';

const contentQuery = (id: string) =>
  queryOptions({ queryKey: ['churchContent', 'detail', id], queryFn: () => getContent({ data: { id } }) });

export const Route = createFileRoute('/content/$id')({
  loader: async ({ context, params }) => {
    const item = await context.queryClient.query(contentQuery(params.id));
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'VCC'} · VCC` }] }),
  notFoundComponent: () => <PageShell><p>This post isn't available. <Link to="/" className="text-primary underline">Go home</Link></p></PageShell>,
  component: ContentPage,
});

function ContentPage() {
  const { id } = Route.useParams();
  const { data: item } = useSuspenseQuery(contentQuery(id));
  const router = useRouter();
  if (!item) return null;
  return (
    <PageShell>
      <button onClick={() => router.history.back()} className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> Back</button>
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-md" style={item.colour ? { borderTop: `8px solid ${item.colour}` } : undefined}>
        {item.images[0] && <img src={item.images[0]} alt="" className="max-h-64 w-full object-cover sm:max-h-96" />}
        <div className="p-4 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.section}{item.ministry ? ` · ${item.ministry}` : ''}</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl text-primary" style={item.colour ? { color: item.colour } : undefined}>{item.title}</h2>
          {item.eventDate && <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{item.eventDate}</p>}
          {item.section === 'Word & Worship' && WORD_PARTS.some(([k]) => item[k].trim()) ? (
            <div className="mt-5 space-y-5">
              {WORD_PARTS.filter(([k]) => item[k].trim()).map(([k, label]) => (
                <section key={k} className={k === 'mainScripture' ? 'rounded-xl border-l-4 border-accent bg-accent/10 p-4' : ''}>
                  <h3 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-primary">{label}</h3>
                  <p className={`whitespace-pre-wrap leading-relaxed ${k === 'mainScripture' ? 'font-serif text-lg italic' : ''}`}>{item[k]}</p>
                </section>
              ))}
            </div>
          ) : <div className="mt-4 whitespace-pre-wrap leading-relaxed">{item.body}</div>}
          {item.images.length > 1 && <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{item.images.slice(1).map(u => <a key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="" loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></a>)}</div>}
          {item.videos.length > 0 && <div className="mt-5 space-y-3">{item.videos.map(u => <video key={u} src={u} controls preload="metadata" className="w-full rounded-lg bg-black" />)}</div>}
        </div>
      </article>
      <ClientOnly fallback={null}><Engagement contentId={item.id} /></ClientOnly>
    </PageShell>
  );
}
