import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, Lock } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Label } from '@project/components/ui/label';
import { PasswordInput, PhoneInput } from './AuthInputs';
import { adminLogin } from '../lib/admin.functions';
import { setToken } from '../lib/session';

export function LoginForm({ onDone }: { onDone: () => void }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({
    mutationFn: () => adminLogin({ data: { phone: `+265${phone.replace(/\s/g, '')}`, password } }),
    onSuccess: r => { setToken(r.token); onDone(); },
  });
  return (
    <form onSubmit={e => { e.preventDefault(); login.mutate(); }}
      className="mx-auto max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lg">
      <div className="text-center">
        <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground"><Lock className="h-5 w-5" /></div>
        <h2 className="text-xl font-bold text-primary">Administrator Sign In</h2>
        <p className="text-sm text-muted-foreground">Accounts are created by the super admin.</p>
      </div>
      <div className="space-y-1.5"><Label htmlFor="phone">Phone number</Label><PhoneInput id="phone" value={phone} onChange={setPhone} /></div>
      <div className="space-y-1.5"><Label htmlFor="pw">Password</Label><PasswordInput id="pw" value={password} onChange={e => setPassword(e.target.value)} /></div>
      {login.error && <p className="text-sm text-destructive">{login.error.message}</p>}
      <Button type="submit" className="w-full" disabled={login.isPending || !phone || !password}>
        {login.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Sign In
      </Button>
    </form>
  );
}
