import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Switch } from '@project/components/ui/switch';
import { Skeleton } from '@project/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { AddAdminDialog } from './AddAdminDialog';
import { PasswordInput } from './AuthInputs';
import { deleteAdmin, listAdmins, updateAdmin } from '../lib/admin.functions';
import { getToken } from '../lib/session';

type AdminView = Awaited<ReturnType<typeof listAdmins>>[number];

export function AdminsManager({ meId }: { meId: string }) {
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<AdminView | null>(null);
  const [resetFor, setResetFor] = useState<AdminView | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['administrators'], queryFn: () => listAdmins({ data: { token: getToken() } }) });
  const refresh = () => qc.invalidateQueries({ queryKey: ['administrators'] });
  const update = useMutation({
    mutationFn: (v: { id: string; active?: boolean; password?: string }) => updateAdmin({ data: { token: getToken(), ...v } }),
    onSuccess: (_r, v) => { if (v.password) { toast.success('Password reset'); setResetFor(null); } return refresh(); },
    onError: e => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteAdmin({ data: { token: getToken(), id } }),
    onSuccess: () => { toast.success('Administrator deleted'); return refresh(); },
    onError: e => toast.error(e.message),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{data?.length ?? 0} administrators</p>
        <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add administrator</Button>
      </div>
      {isLoading ? <Skeleton className="h-32" /> : data?.map(a => (
        <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{a.name} {a.id === meId && <span className="text-xs text-muted-foreground">(you)</span>}</p>
            <p className="text-sm text-muted-foreground">{a.phone}</p>
          </div>
          <Badge variant={a.role === 'Super Admin' ? 'default' : 'secondary'}>{a.role}</Badge>
          {a.id !== meId && <>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={update.isPending && update.variables?.id === a.id && update.variables.active !== undefined ? update.variables.active : a.active}
                onCheckedChange={v => update.mutate({ id: a.id, active: v })} /> Active
            </label>
            <Button size="icon" variant="ghost" aria-label="Reset password" onClick={() => setResetFor(a)}><KeyRound className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => setToDelete(a)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </>}
        </div>
      ))}
      <AddAdminDialog open={adding} onOpenChange={setAdding} />
      <ResetDialog admin={resetFor} onClose={() => setResetFor(null)} onSave={p => resetFor && update.mutate({ id: resetFor.id, password: p })} pending={update.isPending} />
      <AlertDialog open={!!toDelete} onOpenChange={o => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>They will no longer be able to sign in.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => toDelete && remove.mutate(toDelete.id)}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ResetDialog({ admin, onClose, onSave, pending }: { admin: AdminView | null; onClose: () => void; onSave: (p: string) => void; pending: boolean }) {
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const error = pw && pw.length < 6 ? 'At least 6 characters' : confirm && pw !== confirm ? 'Passwords do not match' : '';
  return (
    <Dialog open={!!admin} onOpenChange={o => { if (!o) { onClose(); setPw(''); setConfirm(''); } }}>
      <DialogContent>
        <DialogHeader><DialogTitle>Reset password for {admin?.name}</DialogTitle></DialogHeader>
        <PasswordInput placeholder="New password" value={pw} onChange={e => setPw(e.target.value)} />
        <PasswordInput placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} />
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button disabled={pending || !!error || !pw || pw !== confirm} onClick={() => onSave(pw)}>Save password</Button>
      </DialogContent>
    </Dialog>
  );
}
