import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Flame, Hand, Heart, Loader2, LogOut, MessageCircle, Send, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { MemberAuthDialog } from './MemberAuthDialog';
import { addComment, deleteComment, getEngagement, react, REACTIONS } from '../lib/engagement.functions';
import { memberLogout } from '../lib/member.functions';
import { clearMemberToken, getMemberToken } from '../lib/session';

const ICONS = { Amen: Hand, Love: Heart, Praying: Sparkles, Praise: Flame } as const;
type Reaction = (typeof REACTIONS)[number];

export function Engagement({ contentId }: { contentId: string }) {
  const qc = useQueryClient();
  const [token, setTok] = useState(getMemberToken);
  const [authOpen, setAuthOpen] = useState(false);
  const [text, setText] = useState('');
  const key = ['comments', contentId, token];
  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => getEngagement({ data: { contentId, token } }) });
  const refresh = () => qc.invalidateQueries({ queryKey: ['comments', contentId] });
  const me = data?.me;
  const needAccount = () => { if (!me) { setAuthOpen(true); return true; } return false; };

  const reactM = useMutation({
    mutationFn: (reaction: Reaction) => react({ data: { token, contentId, reaction } }),
    onSuccess: refresh, onError: e => toast.error(e.message),
  });
  const comment = useMutation({
    mutationFn: () => addComment({ data: { token, contentId, text } }),
    onSuccess: async () => { await refresh(); setText(''); }, onError: e => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteComment({ data: { token, id } }),
    onSuccess: refresh, onError: e => toast.error(e.message),
  });
  const signOut = async () => { await memberLogout({ data: { token } }).catch(() => {}); clearMemberToken(); setTok(''); };

  const pending = reactM.isPending ? reactM.variables : null;
  const mine = pending ? (data?.mine === pending ? null : pending) : data?.mine;

  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-md">
      <div className="flex flex-wrap gap-2">
        {REACTIONS.map(r => {
          const Icon = ICONS[r];
          const count = (data?.counts[r] ?? 0) + (pending ? (r === mine ? 1 : 0) - (r === data?.mine ? 1 : 0) : 0);
          return (
            <button key={r} onClick={() => !needAccount() && reactM.mutate(r)} disabled={reactM.isPending}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${mine === r ? 'bg-primary text-primary-foreground ring-primary' : 'bg-background text-primary ring-border hover:bg-muted'}`}>
              <Icon className="h-4 w-4" /> {r} <span className="opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold text-primary"><MessageCircle className="h-4 w-4" /> Comments ({data?.comments.length ?? 0})</h3>
        {me && <button onClick={signOut} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><LogOut className="h-3 w-3" /> {me.name} · Sign out</button>}
      </div>

      {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : (
        <ul className="space-y-3">
          {data?.comments.map(c => (
            <li key={c.id} className="rounded-xl bg-muted/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{c.author} <span className="font-normal text-muted-foreground">· {c.postedAt ? formatDistanceToNow(new Date(c.postedAt), { addSuffix: true }) : ''}</span></p>
                {c.isMine && <button aria-label="Delete comment" onClick={() => remove.mutate(c.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm">{c.text}</p>
            </li>
          ))}
          {data?.comments.length === 0 && <p className="text-sm text-muted-foreground">Be the first to comment.</p>}
        </ul>
      )}

      {me ? (
        <form className="flex items-end gap-2" onSubmit={e => { e.preventDefault(); if (text.trim()) comment.mutate(); }}>
          <Textarea rows={2} placeholder="Write a comment…" value={text} maxLength={1000} onChange={e => setText(e.target.value)} />
          <Button type="submit" size="icon" disabled={comment.isPending || !text.trim()} aria-label="Post comment">
            {comment.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      ) : (
        <Button variant="outline" className="w-full" onClick={() => setAuthOpen(true)}>Want to comment? Create an account or sign in</Button>
      )}
      <MemberAuthDialog open={authOpen} onOpenChange={setAuthOpen} onDone={() => setTok(getMemberToken())} />
    </section>
  );
}
