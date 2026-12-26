import { createFileRoute } from '@tanstack/react-router';
import { MapPin, Navigation } from 'lucide-react';
import { PageShell } from '../components/ChurchHeader';

export const VISIT_TEXT = 'We are behind Thyolo Boma main market, on the West side, you are most welcome.';
const PLUS_CODE = 'W4JR+77R, Thyolo';
const q = encodeURIComponent(PLUS_CODE);

export const Route = createFileRoute('/visit')({
  head: () => ({ meta: [{ title: 'Visit us · Thyolo Living Waters Church' }] }),
  component: VisitPage,
});

function VisitPage() {
  return (
    <PageShell>
      <div className="mb-8 flex items-center gap-4 border-b border-border pb-6">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><MapPin className="h-7 w-7" /></div>
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">Visit us</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-5">
          <p className="rounded-2xl border-l-4 border-accent bg-card p-6 font-serif text-lg leading-relaxed shadow-sm">{VISIT_TEXT}</p>
          <div className="rounded-2xl bg-card p-5 shadow-sm ring-1 ring-border">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Google Maps address</p>
            <p className="mt-1 text-xl font-bold text-primary">{PLUS_CODE}</p>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-foreground shadow transition hover:brightness-105">
              <Navigation className="h-4 w-4" /> Get directions
            </a>
          </div>
        </div>
        <iframe title="Church location map" src={`https://maps.google.com/maps?q=${q}&z=17&output=embed`} loading="lazy"
          className="h-80 w-full rounded-2xl border-0 shadow-md ring-1 ring-border lg:h-[28rem]" />
      </div>
    </PageShell>
  );
}
