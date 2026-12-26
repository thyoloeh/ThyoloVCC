import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ClipboardList, LogIn, LogOut, UserPlus } from 'lucide-react';
import { MemberAuthDialog } from './MemberAuthDialog';
import { memberLogout, memberMe } from '../lib/member.functions';
import { clearMemberToken, getMemberToken } from '../lib/session';

export function MemberBar() {
  const qc = useQueryClient();
  const [token, setTok] = useState(getMemberToken);
  const [mode, setMode] = useState<'signup' | 'signin' | null>(null);
  const me = useQuery({ queryKey: ['memberMe', token], queryFn: () => memberMe({ data: { token } }), enabled: !!token, retry: false });
  const signOut = async () => {
    await memberLogout({ data: { token } }).catch(() => {});
    clearMemberToken(); setTok(''); qc.removeQueries({ queryKey: ['comments'] });
  };
  const btn = 'flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold';

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
        {me.data ? (
          <>
            <p className="text-sm">Welcome, <span className="font-bold text-primary">{me.data.name}</span> 👋</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/registration" className={`${btn} bg-accent text-accent-foreground`}><ClipboardList className="h-4 w-4" /> My registration</Link>
              <button onClick={signOut} className={`${btn} bg-muted`}><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Join our church family to comment, react and register as a member.</p>
            <div className="flex gap-2">
              <button onClick={() => setMode('signup')} className={`${btn} bg-primary text-primary-foreground`}><UserPlus className="h-4 w-4" /> Register</button>
              <button onClick={() => setMode('signin')} className={`${btn} bg-muted text-primary`}><LogIn className="h-4 w-4" /> Sign in</button>
            </div>
          </>
        )}
      </div>
      {mode && <MemberAuthDialog key={mode} initialMode={mode} open onOpenChange={o => !o && setMode(null)} onDone={() => setTok(getMemberToken())} />}
    </div>
  );
}
