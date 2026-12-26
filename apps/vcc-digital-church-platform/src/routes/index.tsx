import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { ChurchHeader, LOGO, SiteFooter } from '../components/ChurchHeader';
import { PostCard } from '../components/PostCard';
import { listSectionContent, type ContentItem } from '../lib/content.functions';

const FEATURED = [
  { name: 'Events & Updates', slug: 'events', title: 'Events & Updates', blurb: 'Programmes, announcements and what is coming up' },
  { name: 'Word & Worship', slug: 'word-worship', title: 'Word & Worship', blurb: 'Sermons, devotionals and Bible study' },
  { name: 'Welfare', slug: 'welfare', title: 'Welfare', blurb: 'Care and support for our people' },
];
const homeQuery = (section: string) =>
  queryOptions({ queryKey: ['churchContent', 'section', section], queryFn: () => listSectionContent({ data: { section } }) });

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Thyolo Victory Christian Centre' }] }),
  loader: ({ context }) => Promise.all(FEATURED.map(f => context.queryClient.query(homeQuery(f.name)))),
  component: Home,
});

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-[hsl(224_70%_36%)] to-[hsl(212_80%_48%)] text-primary-foreground">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
      <img src={LOGO} alt="" className="pointer-events-none absolute -bottom-20 -right-16 h-80 w-80 rounded-full opacity-10 sm:h-[28rem] sm:w-[28rem]" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <p className="font-serif text-lg italic text-accent">Faith • Worship • Fellowship</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">Welcome to Thyolo Victory Christian Centre</h1>
        <p className="mt-4 max-w-xl text-primary-foreground/80">Spearheading revival in Thyolo District and beyond. Together in Christ, transforming lives.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/section/$slug" params={{ slug: 'events' }} className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground shadow-lg transition hover:brightness-105">Upcoming events <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/section/$slug" params={{ slug: 'about' }} className="flex items-center gap-2 rounded-full px-6 py-3 font-semibold ring-1 ring-white/40 transition hover:bg-white/10"><MapPin className="h-4 w-4" /> Visit us</Link>
        </div>
      </motion.div>
    </section>
  );
}

function FeedSection({ f, items }: { f: (typeof FEATURED)[number]; items: ContentItem[] }) {
  const [lead, ...rest] = items;
  return (
    <section className="mx-auto max-w-6xl px-4 pt-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-foreground/60">Latest</p>
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">{f.title}</h2>
          <p className="text-sm text-muted-foreground">{f.blurb}</p>
        </div>
        <Link to="/section/$slug" params={{ slug: f.slug }} className="shrink-0 text-sm font-semibold text-primary hover:underline">View all →</Link>
      </div>
      {!lead ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Nothing posted yet. Check back soon.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          <div className="md:col-span-2"><PostCard item={lead} large /></div>
          <div className="grid gap-5">{rest.slice(0, 2).map(i => <PostCard key={i.id} item={i} />)}</div>
        </div>
      )}
    </section>
  );
}

function Home() {
  const results = FEATURED.map(f => useSuspenseQuery(homeQuery(f.name)).data);
  return (
    <div className="flex min-h-screen flex-col">
      <ChurchHeader />
      <Hero />
      <main className="flex-1">
        {FEATURED.map((f, i) => <FeedSection key={f.slug} f={f} items={results[i]} />)}
      </main>
      <SiteFooter />
    </div>
  );
}
