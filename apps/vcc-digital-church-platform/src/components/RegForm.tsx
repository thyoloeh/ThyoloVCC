import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { PhoneInput } from './AuthInputs';
import { DobSelect, isFullDate } from './DobSelect';
import { DISTRICTS, HOME_CELLS, type Registration } from '../lib/districts';

export type RegFormInput = Omit<Registration, 'id' | 'lastSubmitted' | 'sex'> & { sex: 'Male' | 'Female' };

const blank: Registration = { fullName: '', sex: '', currentDistrict: '', dateOfBirth: '', contactNumber: '', currentVillage: '',
  nearestLandmark: '', homeCell: '', homeDistrict: '', homeVillage: '', nextOfKinName: '', nextOfKinPhone: '' };
const local = (p: string) => p.replace(/^\+265/, '');

export function RegForm({ initial, defaultName, onDone, save: saveFn }: { initial: Registration | null; defaultName: string; onDone: () => void; save: (form: RegFormInput, id?: string) => Promise<unknown> }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Registration>(() => initial
    ? { ...initial, contactNumber: local(initial.contactNumber), nextOfKinPhone: local(initial.nextOfKinPhone) }
    : { ...blank, fullName: defaultName });
  const [errors, setErrors] = useState<string[]>([]);
  useEffect(() => { setErrors([]); }, [f]);
  const set = (k: keyof Registration) => (v: string) => setF(p => ({ ...p, [k]: v }));
  const save = useMutation({
    mutationFn: () => saveFn({
      fullName: f.fullName, sex: f.sex as 'Male' | 'Female', currentDistrict: f.currentDistrict, dateOfBirth: f.dateOfBirth,
      contactNumber: `+265${f.contactNumber.replace(/\s/g, '')}`, currentVillage: f.currentVillage, nearestLandmark: f.nearestLandmark,
      homeCell: f.homeCell, homeDistrict: f.homeDistrict, homeVillage: f.homeVillage, nextOfKinName: f.nextOfKinName,
      nextOfKinPhone: `+265${f.nextOfKinPhone.replace(/\s/g, '')}` }, initial?.id),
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
        <div className="space-y-1"><Label>Home Cell</Label>
          <Select value={f.homeCell || undefined} onValueChange={set('homeCell')}><SelectTrigger><SelectValue placeholder="Select one" /></SelectTrigger>
            <SelectContent>{[...HOME_CELLS, ...(f.homeCell && !HOME_CELLS.includes(f.homeCell) ? [f.homeCell] : [])].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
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
