import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { MemberAuthDialog } from './MemberAuthDialog';
import { Loader2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Composer, CommentItem } from './CommentThread';
import { ReactionBar } from './Reactions';
import { addComment, deleteComment, getEngagement, react, type REACTIONS } from '../lib/engagement.functions';
import { getMemberToken } from '../lib/session';

type Reaction = (typeof REACTIONS)[number];

export function Engagement({ contentId }: { contentId: string }) {
  const qc = useQueryClient();
  const token = getMemberToken();
  const [mode, setMode] = useState<'signup' | 'signin' | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['comments', contentId, token], queryFn: () => getEngagement({ data: { contentId, token } }) });
  const refresh = () => qc.invalidateQueries({ queryKey: ['comments', contentId] });
  const me = data?.me;

  const reactM = useMutation({
    mutationFn: (v: { reaction: Reaction; commentId?: string }) => react({ data: { token, contentId, ...v } }),
    onSuccess: refresh, onError: e => toast.error(e.message),
  });
  const comment = useMutation({
    mutationFn: (v: { text: string; parentId?: string }) => addComment({ data: { token, contentId, ...v } }),
    onSuccess: refresh, onError: e => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteComment({ data: { token, id } }),
    onSuccess: refresh, onError: e => toast.error(e.message),
  });

  const all = data?.comments ?? [];
  const top = all.filter(c => !c.parentId);
  const repliesOf = (id: string) => all.filter(c => c.parentId === id);

  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        {me ? <ReactionBar counts={data?.counts ?? {}} mine={data?.mine ?? null} onReact={r => reactM.mutate({ reaction: r })} />
          : <div className="flex gap-2 text-sm">{Object.entries(data?.counts ?? {}).map(([e, n]) => <span key={e}>{e} {n}</span>)}</div>}
        <span className="flex items-center gap-1 text-sm text-muted-foreground"><MessageCircle className="h-4 w-4" /> {all.length}</span>
      </div>

      {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : (
        <div className="space-y-4">
          {top.map(c => (
            <CommentItem key={c.id} c={c} replies={repliesOf(c.id)} canAct={!!me} replyPending={comment.isPending}
              onReact={(commentId, reaction) => reactM.mutate({ commentId, reaction })}
              onReply={(parentId, text) => comment.mutateAsync({ parentId, text })}
              onDelete={id => remove.mutate(id)} />
          ))}
          {top.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
        </div>
      )}

      {me ? <Composer placeholder={`Write a comment as ${me.name}…`} pending={comment.isPending} onSend={text => comment.mutateAsync({ text })} />
        : <p className="rounded-xl bg-muted p-3 text-center text-sm text-muted-foreground">
            Only registered members can comment and react.{' '}
            <button onClick={() => setMode('signup')} className="font-semibold text-primary underline">Register</button> or{' '}
            <button onClick={() => setMode('signin')} className="font-semibold text-primary underline">sign in</button>.
          </p>}
      {mode && <MemberAuthDialog key={mode} initialMode={mode} open onOpenChange={o => !o && setMode(null)} onDone={() => { setMode(null); window.location.reload(); }} />}
    </section>
  );
}
