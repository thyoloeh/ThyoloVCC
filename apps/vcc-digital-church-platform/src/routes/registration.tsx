import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle2, FilePen, FilePlus2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Skeleton } from '@project/components/ui/skeleton';
import { PageShell } from '../components/ChurchHeader';
import { RegForm } from '../components/RegForm';
import { DISTRICTS, type Registration } from '../lib/districts';
import { getMyRegistrations, submitRegistration } from '../lib/registration.functions';
import { getMemberToken } from '../lib/session';

export const Route = createFileRoute('/registration')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Member Registration · VCC' }] }),
  component: RegistrationPage,
});

function RegistrationPage() {
  const token = getMemberToken();
  const q = useQuery({ queryKey: ['memberRegistrations', 'mine', token], queryFn: () => getMyRegistrations({ data: { token } }), enabled: !!token, retry: false });
  const [view, setView] = useState<'choose' | 'new' | 'list' | Registration>('choose');
  const back = () => setView('choose');
  return (
    <PageShell>
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
      <h2 className="text-2xl font-bold text-primary">Member Registration</h2>
      <p className="mb-4 text-sm text-muted-foreground">You can submit forms for yourself and for other people, and come back any time to edit and resubmit them.</p>
      {!token || q.isError ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">Please <Link to="/" className="font-semibold text-primary underline">register or sign in on the home page</Link> first.</div>
      ) : !q.data ? <Skeleton className="h-48 rounded-2xl" /> : view === 'choose' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <ChoiceCard icon={<FilePlus2 className="h-6 w-6" />} title="New" text="Fill in a new registration form" onClick={() => setView('new')} />
          {q.data.registrations.length > 0 && <ChoiceCard icon={<FilePen className="h-6 w-6" />} title="Edit" text={`Edit one of your ${q.data.registrations.length} submitted form${q.data.registrations.length > 1 ? 's' : ''}`} onClick={() => setView('list')} />}
        </div>
      ) : view === 'list' ? (
        <div className="space-y-3">
          <BackBtn onClick={back} />
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {q.data.registrations.map(r => (
              <li key={r.id}><button onClick={() => setView(r)} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted">
                <span className="min-w-0"><span className="block truncate font-semibold">{r.fullName}</span>
                  <span className="text-xs text-muted-foreground">Submitted {r.lastSubmitted ? format(new Date(r.lastSubmitted), 'd MMM yyyy, HH:mm') : ''}</span></span>
                <FilePen className="h-4 w-4 shrink-0 text-primary" /></button></li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-3"><BackBtn onClick={back} />
          <RegForm key={view === 'new' ? 'new' : view.id} initial={view === 'new' ? null : view} defaultName={q.data.registrations.length ? '' : q.data.me.name} onDone={back}
            save={(form, id) => submitRegistration({ data: { token: getMemberToken(), id, form } })} /></div>
      )}
    </PageShell>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> New or Edit</button>;
}

function ChoiceCard({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-md transition hover:border-primary">
      <span className="rounded-full bg-primary/10 p-3 text-primary">{icon}</span>
      <span><span className="block text-lg font-bold text-primary">{title}</span><span className="text-sm text-muted-foreground">{text}</span></span>
    </button>
  );
}

