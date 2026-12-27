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
import { PhoneInput } from '../components/AuthInputs';
import { DobSelect, isFullDate } from '../components/DobSelect';
import { DISTRICTS, type Registration } from '../lib/districts';
import { getMyRegistrations, submitRegistration } from '../lib/registration.functions';
import { getMemberToken } from '../lib/session';

export const Route = createFileRoute('/registration')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Member Registration · VCC' }] }),
  component: RegistrationPage,
});

const blank: Registration = { fullName: '', sex: '', currentDistrict: '', dateOfBirth: '', contactNumber: '', currentVillage: '',
  nearestLandmark: '', homeCell: '', homeDistrict: '', homeVillage: '', nextOfKinName: '', nextOfKinPhone: '' };
const local = (p: string) => p.replace(/^\+265/, '');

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
          <RegForm key={view === 'new' ? 'new' : view.id} initial={view === 'new' ? null : view} defaultName={q.data.registrations.length ? '' : q.data.me.name} onDone={back} /></div>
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

function RegForm({ initial, defaultName, onDone }: { initial: Registration | null; defaultName: string; onDone: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Registration>(() => initial
    ? { ...initial, contactNumber: local(initial.contactNumber), nextOfKinPhone: local(initial.nextOfKinPhone) }
    : { ...blank, fullName: defaultName });
  const [errors, setErrors] = useState<string[]>([]);
  useEffect(() => { setErrors([]); }, [f]);
  const set = (k: keyof Registration) => (v: string) => setF(p => ({ ...p, [k]: v }));
  const save = useMutation({
    mutationFn: () => submitRegistration({ data: { token: getMemberToken(), id: initial?.id, form: {
      fullName: f.fullName, sex: f.sex as 'Male' | 'Female', currentDistrict: f.currentDistrict, dateOfBirth: f.dateOfBirth,
      contactNumber: `+265${f.contactNumber.replace(/\s/g, '')}`, currentVillage: f.currentVillage, nearestLandmark: f.nearestLandmark,
      homeCell: f.homeCell, homeDistrict: f.homeDistrict, homeVillage: f.homeVillage, nextOfKinName: f.nextOfKinName,
      nextOfKinPhone: `+265${f.nextOfKinPhone.replace(/\s/g, '')}` } } }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['memberRegistrations'] }); toast.success(initial ? 'Form updated' : 'Registration submitted. Thank you!'); onDone(); },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    const missing: string[] = (['fullName', 'sex', 'currentDistrict', 'dateOfBirth', 'currentVillage', 'homeDistrict', 'homeVillage', 'nextOfKinName'] as const).filter(k => !f[k].trim());
    if (!isFullDate(f.dateOfBirth) && !missing.includes('dateOfBirth')) missing.push('dateOfBirth');
    const badPhone = [f.contactNumber, f.nextOfKinPhone].some(p => !/^\d{9}$/.test(p.replace(/\s/g, '')));
    if (missing.length || badPhone) { setErrors([...missing, ...(badPhone ? ['phone'] : [])]); return; }
    save.mutate();
  };
  const req = (k: string) => errors.includes(k) && <p className="text-xs text-destructive">Required</p>;
  const text = (k: keyof Registration, label: string, required = true) => (
    <div className="space-y-1"><Label>{label}{required && ' *'}</Label><Input value={f[k] ?? ''} onChange={e => set(k)(e.target.value)} />{req(k)}</div>
  );
  const district = (k: 'currentDistrict' | 'homeDistrict', label: string) => (
    <div className="space-y-1"><Label>{label} *</Label>
      <Select value={f[k] || undefined} onValueChange={set(k)}><SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
        <SelectContent>{DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>{req(k)}</div>
  );

  return (
    <form onSubmit={e => { e.preventDefault(); submit(); }} className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-md">
      {initial?.lastSubmitted && <p className="flex items-center gap-2 rounded-lg bg-green-50 p-2 text-sm text-green-800"><CheckCircle2 className="h-4 w-4" /> Submitted. Last updated {format(new Date(initial.lastSubmitted), 'd MMM yyyy, HH:mm')}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {text('fullName', 'Full Name')}
        <div className="space-y-1"><Label>Sex *</Label>
          <Select value={f.sex || undefined} onValueChange={set('sex')}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem></SelectContent></Select>{req('sex')}</div>
        <div className="space-y-1"><Label>Date of Birth *</Label>
          <DobSelect value={f.dateOfBirth} onChange={set('dateOfBirth')} />{req('dateOfBirth')}</div>
        <div className="space-y-1"><Label>Contact Number *</Label><PhoneInput value={f.contactNumber} onChange={set('contactNumber')} /></div>
        {district('currentDistrict', 'Current District')}
        {text('currentVillage', 'Current Village')}
        {text('nearestLandmark', 'Nearest Landmark', false)}
        {text('homeCell', 'Home Cell', false)}
        {district('homeDistrict', 'Home District')}
        {text('homeVillage', 'Home Village')}
        {text('nextOfKinName', 'Next of Kin Name')}
        <div className="space-y-1"><Label>Next of Kin Phone *</Label><PhoneInput value={f.nextOfKinPhone} onChange={set('nextOfKinPhone')} /></div>
      </div>
      {errors.includes('phone') && <p className="text-sm text-destructive">Enter 9 digits after +265 for both phone numbers.</p>}
      <Button type="submit" className="w-full sm:w-auto" disabled={save.isPending}>
        {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {initial ? 'Update & resubmit' : 'Submit registration'}
      </Button>
    </form>
  );
}
