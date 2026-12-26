import { ClientOnly, createFileRoute, Link } from '@tanstack/react-router';
import { ChevronRight, ClipboardList, Lock, ShieldCheck } from 'lucide-react';
import { ChurchHeader } from '../components/ChurchHeader';
import { MemberBar } from '../components/MemberBar';
import { SECTIONS, type Section } from '../lib/sections';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'VCC Digital Church Platform' }] }),
  component: Dashboard,
});

function Tile({ s }: { s: Section }) {
  const Icon = s.icon;
  return (
    <Link
      to="/section/$slug"
      params={{ slug: s.slug }}
      className={`group flex items-center gap-4 rounded-2xl border border-border bg-gradient-to-r ${s.tint} p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
    >
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-accent bg-primary text-primary-foreground">
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1 border-l-2 border-accent pl-4">
        <h2 className="text-xl font-bold text-primary">{s.title}</h2>
        <p className="text-sm text-foreground/80">{s.blurb}</p>
      </div>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition group-hover:translate-x-0.5">
        <ChevronRight className="h-5 w-5" />
      </span>
    </Link>
  );
}

function Dashboard() {
  return (
    <div className="flex min-h-screen flex-col">
      <ChurchHeader>
        <div className="mt-3 inline-block rounded-full bg-primary/60 px-4 py-1 text-xs font-semibold ring-1 ring-white/30">VCC Digital Church Platform</div>
      </ChurchHeader>
      <ClientOnly fallback={<div className="h-20" />}><MemberBar /></ClientOnly>
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-3 px-4 py-6 sm:grid-cols-2">
        {SECTIONS.filter(s => s.slug !== 'about').map(s => <Tile key={s.slug} s={s} />)}
        <Link to="/registration" className="group flex items-center gap-4 rounded-2xl border border-border bg-gradient-to-r from-yellow-100 to-white p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-accent bg-primary text-primary-foreground"><ClipboardList className="h-6 w-6" /></div>
          <div className="min-w-0 flex-1 border-l-2 border-accent pl-4">
            <h2 className="text-xl font-bold text-primary">Member Registration</h2>
            <p className="text-sm text-foreground/80">Fill in or update your membership details</p>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><ChevronRight className="h-5 w-5" /></span>
        </Link>
      </main>
      <footer className="bg-primary text-primary-foreground">
        <div className="h-1.5 bg-accent" />
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-accent" />
            <div>
              <p className="font-semibold">Administration</p>
              <p className="text-xs text-primary-foreground/70">Manage church information and settings</p>
            </div>
          </div>
          <p className="hidden font-serif italic md:block">Together in Christ, Transforming Lives</p>
          <Link to="/admin" className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-lg">
            <Lock className="h-4 w-4" /> Admin Sign In
          </Link>
        </div>
      </footer>
    </div>
  );
}
