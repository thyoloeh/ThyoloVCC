import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MemberAuthDialog } from './MemberAuthDialog';
import { memberLogout, memberMe } from '../lib/member.functions';
import { clearMemberToken, getMemberToken } from '../lib/session';

/** Compact Register / Sign in links (or the member's name and Sign out) for the site header. */
export function MemberBar({ dark }: { dark?: boolean }) {
  const qc = useQueryClient();
  const [token, setTok] = useState(getMemberToken);
  const [mode, setMode] = useState<'signup' | 'signin' | null>(null);
  const me = useQuery({ queryKey: ['memberMe', token], queryFn: () => memberMe({ data: { token } }), enabled: !!token, retry: false });
  const signOut = async () => {
    await memberLogout({ data: { token } }).catch(() => {});
    clearMemberToken(); setTok(''); qc.removeQueries({ queryKey: ['comments'] });
  };
  const link = `text-sm font-medium transition ${dark ? 'text-white/80 hover:text-white' : 'text-foreground/70 hover:text-primary'}`;

  return (
    <div className="flex items-center gap-3">
      {me.data ? (
        <>
          <span className={`max-w-[10rem] truncate text-sm font-semibold ${dark ? 'text-white' : 'text-primary'}`}>Hi, {me.data.name.split(' ')[0]} 👋</span>
          <button onClick={signOut} className={link}>Sign out</button>
        </>
      ) : (
        <>
          <button onClick={() => setMode('signin')} className={link}>Sign in</button>
          <button onClick={() => setMode('signup')} className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-accent-foreground transition hover:brightness-105">Register</button>
        </>
      )}
      {mode && <MemberAuthDialog key={mode} initialMode={mode} open onOpenChange={o => !o && setMode(null)} onDone={() => setTok(getMemberToken())} />}
    </div>
  );
}
