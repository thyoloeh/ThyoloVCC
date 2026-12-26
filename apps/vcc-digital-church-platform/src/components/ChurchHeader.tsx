import { Link } from '@tanstack/react-router';
import { Cross, Info } from 'lucide-react';
import type { ReactNode } from 'react';

export function ChurchHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-primary via-[hsl(224_76%_38%)] to-[hsl(215_80%_50%)] text-primary-foreground">
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent/30 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-4 pb-4 pt-3">
        <div className="flex items-center justify-between gap-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-accent bg-white/10">
            <Cross className="h-4 w-4 text-accent" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold uppercase leading-tight tracking-wide sm:text-base">Thyolo Victory Christian Centre</h1>
            <p className="font-serif text-xs italic text-accent">Faith • Worship • Fellowship</p>
          </div>
        </Link>
        <Link to="/section/$slug" params={{ slug: 'about' }} className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/30 hover:bg-white/25">
          <Info className="h-3.5 w-3.5 text-accent" /> About VCC
        </Link>
        </div>
        {children}
      </div>
      <div className="h-1.5 bg-accent" />
    </header>
  );
}

export function PageShell({ children, header }: { children: ReactNode; header?: ReactNode }) {
  return (
    <div className="min-h-screen">
      <ChurchHeader>{header}</ChurchHeader>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
