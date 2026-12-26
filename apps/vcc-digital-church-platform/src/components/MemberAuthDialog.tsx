import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { PasswordInput, PhoneInput } from './AuthInputs';
import { memberLogin, memberSignup } from '../lib/member.functions';
import { setMemberToken } from '../lib/session';

const signupSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter your full name' }),
  phone: z.string().regex(/^\d{9}$/, { error: 'Enter 9 digits after +265' }),
  password: z.string().min(6, { error: 'At least 6 characters' }),
  confirm: z.string(),
}).refine(v => v.password === v.confirm, { error: 'Passwords do not match', path: ['confirm'] });

const blank = { name: '', phone: '', password: '', confirm: '' };

export function MemberAuthDialog({ open, onOpenChange, onDone, initialMode = 'signup' }: { open: boolean; onOpenChange: (o: boolean) => void; onDone: () => void; initialMode?: 'signup' | 'signin' }) {
  const [mode, setMode] = useState<'signup' | 'signin'>(initialMode);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof blank) => (v: string) => setForm(f => ({ ...f, [k]: v }));
  const phone = form.phone.replace(/\s/g, '');
  const submit = useMutation({
    mutationFn: () => mode === 'signup'
      ? memberSignup({ data: { name: form.name, phone: `+265${phone}`, password: form.password } })
      : memberLogin({ data: { phone: `+265${phone}`, password: form.password } }),
    onSuccess: r => { setMemberToken(r.token); toast.success(`Welcome, ${r.member.name}!`); setForm(blank); onOpenChange(false); onDone(); },
    onError: e => toast.error(e.message),
  });
  const go = () => {
    if (mode === 'signup') {
      const r = signupSchema.safeParse({ ...form, phone });
      if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), i.message]))); return; }
    } else if (!/^\d{9}$/.test(phone) || !form.password) { setErrors({ phone: !/^\d{9}$/.test(phone) ? 'Enter 9 digits after +265' : '', password: form.password ? '' : 'Enter your password' }); return; }
    setErrors({});
    submit.mutate();
  };
  const err = (k: string) => errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'signup' ? 'Register as a member' : 'Member sign in'}</DialogTitle>
          <DialogDescription>Members can comment, react and fill in the member registration form.</DialogDescription>
        </DialogHeader>
        <Tabs value={mode} onValueChange={v => { setMode(v as 'signup' | 'signin'); setErrors({}); }}>
          <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="signup">Register</TabsTrigger><TabsTrigger value="signin">Sign in</TabsTrigger></TabsList>
        </Tabs>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); go(); }}>
          {mode === 'signup' && <div className="space-y-1"><Label>Full name</Label><Input value={form.name} onChange={e => set('name')(e.target.value)} />{err('name')}</div>}
          <div className="space-y-1"><Label>Phone</Label><PhoneInput value={form.phone} onChange={set('phone')} />{err('phone')}</div>
          <div className="space-y-1"><Label>Password</Label><PasswordInput value={form.password} onChange={e => set('password')(e.target.value)} />{err('password')}</div>
          {mode === 'signup' && <div className="space-y-1"><Label>Confirm password</Label><PasswordInput value={form.confirm} onChange={e => set('confirm')(e.target.value)} />{err('confirm')}</div>}
          <Button type="submit" className="w-full" disabled={submit.isPending}>
            {submit.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {mode === 'signup' ? 'Register' : 'Sign in'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
