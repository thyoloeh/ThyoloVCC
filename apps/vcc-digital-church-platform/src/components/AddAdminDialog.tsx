import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { PasswordInput, PhoneInput } from './AuthInputs';
import { createAdmin } from '../lib/admin.functions';
import { getToken } from '../lib/session';

const schema = z.object({
  name: z.string().trim().min(2, { error: 'Enter the full name' }),
  phone: z.string().regex(/^\d{9}$/, { error: 'Enter 9 digits after +265' }),
  password: z.string().min(6, { error: 'At least 6 characters' }),
  confirm: z.string(),
}).refine(v => v.password === v.confirm, { error: 'Passwords do not match', path: ['confirm'] });

export function AddAdminDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));
  const save = useMutation({
    mutationFn: (v: { name: string; phone: string; password: string }) => createAdmin({ data: { token: getToken(), ...v, phone: `+265${v.phone}` } }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['administrators'] });
      toast.success('Administrator created');
      setForm({ name: '', phone: '', password: '', confirm: '' });
      onOpenChange(false);
    },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    const r = schema.safeParse({ ...form, phone: form.phone.replace(/\s/g, '') });
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), i.message]))); return; }
    setErrors({});
    save.mutate(r.data);
  };
  const err = (k: string) => errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>New administrator</DialogTitle></DialogHeader>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); submit(); }}>
          <div className="space-y-1"><Label>Full name</Label><Input value={form.name} onChange={e => set('name')(e.target.value)} />{err('name')}</div>
          <div className="space-y-1"><Label>Phone</Label><PhoneInput value={form.phone} onChange={set('phone')} />{err('phone')}</div>
          <div className="space-y-1"><Label>Password</Label><PasswordInput value={form.password} onChange={e => set('password')(e.target.value)} />{err('password')}</div>
          <div className="space-y-1"><Label>Confirm password</Label><PasswordInput value={form.confirm} onChange={e => set('confirm')(e.target.value)} />{err('confirm')}</div>
          <Button type="submit" className="w-full" disabled={save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create account</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
