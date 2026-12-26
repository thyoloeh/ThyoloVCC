import { Link } from '@tanstack/react-router';
import { Cross } from 'lucide-react';
import type { ReactNode } from 'react';

export function ChurchHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-primary via-[hsl(224_76%_38%)] to-[hsl(215_80%_50%)] text-primary-foreground">
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent/30 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-4 pb-8 pt-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-accent bg-white/10">
            <Cross className="h-7 w-7 text-accent" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold uppercase leading-tight tracking-wide sm:text-2xl">Thyolo Victory Christian Centre</h1>
            <p className="font-serif text-sm italic text-accent sm:text-base">Faith • Worship • Fellowship</p>
          </div>
        </Link>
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
