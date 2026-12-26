import { ClientOnly, createFileRoute, Link, notFound, useRouter } from '@tanstack/react-router';
import { Engagement } from '../components/Engagement';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { PageShell } from '../components/ChurchHeader';
import { getContent } from '../lib/content.functions';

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
      <button onClick={() => router.history.back()} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> Back</button>
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-md" style={item.colour ? { borderTop: `8px solid ${item.colour}` } : undefined}>
        {item.imageUrl && <img src={item.imageUrl} alt="" className="max-h-96 w-full object-cover" />}
        <div className="p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.section}{item.ministry ? ` · ${item.ministry}` : ''}</p>
          <h2 className="mt-1 text-3xl font-bold text-primary" style={item.colour ? { color: item.colour } : undefined}>{item.title}</h2>
          {item.eventDate && <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{item.eventDate}</p>}
          {item.summary && <p className="mt-4 font-serif text-lg italic text-foreground/80">{item.summary}</p>}
          <div className="mt-4 whitespace-pre-wrap leading-relaxed">{item.body}</div>
        </div>
      </article>
      <ClientOnly fallback={null}><Engagement contentId={item.id} /></ClientOnly>
    </PageShell>
  );
}
