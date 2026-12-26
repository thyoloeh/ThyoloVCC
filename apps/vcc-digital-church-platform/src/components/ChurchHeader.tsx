import { ClientOnly, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { MemberBar } from './MemberBar';

export const LOGO = 'https://images.fillout.com/orgid-965266/flowpublicid-86zvbjczei/widgetid-default/dTqFCdefPByW3useMRwT5T/pasted-image-1798275874648-ykivhv9v.jpg';

type NavItem = { label: string; to: string; slug?: string };
const PRIMARY: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Word & Worship', to: '/section/$slug', slug: 'word-worship' },
  { label: 'Events', to: '/section/$slug', slug: 'events' },
  { label: 'Ministries', to: '/section/$slug', slug: 'ministries' },
  { label: 'About', to: '/section/$slug', slug: 'about' },
];
const MORE: NavItem[] = [
  { label: 'Projects', to: '/section/$slug', slug: 'projects' },
  { label: 'Welfare', to: '/section/$slug', slug: 'welfare' },
  { label: 'Visit us', to: '/visit' },
  { label: 'Member Registration', to: '/registration' },
  { label: 'Administration', to: '/admin' },
];

function NavLink({ item, className, onClick }: { item: NavItem; className: string; onClick?: () => void }) {
  return (
    <Link to={item.to} params={item.slug ? { slug: item.slug } : undefined} onClick={onClick} className={className}
      activeOptions={{ exact: true }} activeProps={{ 'data-active': true } as object}>
      {item.label}
    </Link>
  );
}

function MoreMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-1 text-sm font-medium text-foreground/70 transition hover:text-primary">
        See more <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-border bg-card py-2 shadow-xl">
          {MORE.map(i => <NavLink key={i.label} item={i} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-primary data-[active]:font-semibold data-[active]:text-primary" />)}
        </div>
      )}
    </div>
  );
}

export function ChurchHeader() {
  const [mobile, setMobile] = useState(false);
  const linkCls = 'relative text-sm font-medium text-foreground/70 transition hover:text-primary data-[active]:text-primary data-[active]:after:absolute data-[active]:after:-bottom-1.5 data-[active]:after:left-0 data-[active]:after:h-0.5 data-[active]:after:w-full data-[active]:after:rounded data-[active]:after:bg-accent';
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl sm:h-16 items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img src={LOGO} alt="Living Waters Church International logo" className="h-9 w-9 shrink-0 rounded-full bg-white object-contain" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-bold text-primary">Thyolo Living Waters Church</p>
            <p className="truncate font-serif text-[11px] italic text-muted-foreground">Faith • Worship • Fellowship</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex">
          {PRIMARY.map(i => <NavLink key={i.label} item={i} className={linkCls} />)}
          <MoreMenu />
          <span className="h-5 w-px bg-border" />
          <ClientOnly fallback={null}><MemberBar /></ClientOnly>
        </nav>
        <button className="lg:hidden" aria-label="Menu" onClick={() => setMobile(m => !m)}>{mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
      </div>
      {mobile && (
        <div className="border-t border-border bg-background px-4 pb-4 lg:hidden">
          <nav className="flex flex-col py-2">
            {[...PRIMARY, ...MORE].map(i => <NavLink key={i.label} item={i} onClick={() => setMobile(false)} className="border-b border-border/60 py-2.5 text-[15px] text-foreground/80 data-[active]:font-semibold data-[active]:text-primary" />)}
          </nav>
          <ClientOnly fallback={null}><MemberBar /></ClientOnly>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-10 bg-primary sm:mt-16 text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-8 sm:py-10 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <img src={LOGO} alt="" className="h-12 w-12 rounded-full bg-white object-contain" />
          <div><p className="font-bold">Thyolo Living Waters Church</p><p className="text-sm text-primary-foreground/70">A branch of Living Waters Church International</p></div>
        </div>
        <div className="text-sm text-primary-foreground/80"><p className="mb-1 font-semibold text-primary-foreground">Visit us</p>We are behind Thyolo Boma main market, on the West side, you are most welcome.<br /><Link to="/visit" className="mt-1 inline-block font-semibold text-accent hover:underline">W4JR+77R, Thyolo · Map →</Link></div>
        <p className="font-serif text-lg italic text-accent sm:text-right">Together in Christ,<br />Transforming Lives</p>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ChurchHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4 sm:py-8">{children}</main>
      <SiteFooter />
    </div>
  );
}
