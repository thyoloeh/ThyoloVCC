import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, MessageCircle, Send, Trash2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { EmojiPicker, ReactionBar } from './Reactions';
import type { FeedComment, REACTIONS } from '../lib/engagement.functions';

type Reaction = (typeof REACTIONS)[number];

export function Composer({ onSend, pending, placeholder, autoFocus }: { onSend: (t: string) => Promise<unknown>; pending: boolean; placeholder: string; autoFocus?: boolean }) {
  const [text, setText] = useState('');
  const [emoji, setEmoji] = useState(false);
  return (
    <form className="space-y-1" onSubmit={async e => { e.preventDefault(); if (text.trim()) { await onSend(text); setText(''); setEmoji(false); } }}>
      <div className="flex items-end gap-2">
        <Textarea rows={2} autoFocus={autoFocus} placeholder={placeholder} value={text} maxLength={1000} onChange={e => setText(e.target.value)} className="rounded-2xl" />
        <div className="flex flex-col gap-1">
          <Button type="button" size="icon" variant="ghost" aria-label="Emoji" onClick={() => setEmoji(v => !v)}>😊</Button>
          <Button type="submit" size="icon" disabled={pending || !text.trim()} aria-label="Send">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      {emoji && <EmojiPicker onPick={e => setText(t => t + e)} />}
    </form>
  );
}

const initials = (n: string) => n.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();

export function CommentItem({ c, replies, canAct, onReact, onReply, onDelete, replyPending }: {
  c: FeedComment; replies: FeedComment[]; canAct: boolean;
  onReact: (commentId: string, r: Reaction) => void; onReply: (parentId: string, text: string) => Promise<unknown>;
  onDelete: (id: string) => void; replyPending: boolean;
}) {
  const [replying, setReplying] = useState(false);
  return (
    <div className="flex gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{initials(c.author)}</div>
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-muted/70 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">{c.author}</p>
            {c.isMine && <button aria-label="Delete" onClick={() => onDelete(c.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>}
          </div>
          <p className="whitespace-pre-wrap break-words text-sm">{c.text}</p>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-3 px-1 text-xs text-muted-foreground">
          <span>{c.postedAt ? formatDistanceToNow(new Date(c.postedAt), { addSuffix: true }) : 'now'}</span>
          {canAct && <ReactionBar compact counts={c.counts} mine={c.mine} onReact={r => onReact(c.id, r)} />}
          {!canAct && Object.entries(c.counts).map(([e, n]) => <span key={e}>{e} {n}</span>)}
          {canAct && !c.parentId && <button className="flex items-center gap-1 font-semibold hover:text-foreground" onClick={() => setReplying(v => !v)}><MessageCircle className="h-3 w-3" /> Reply</button>}
        </div>
        {replies.length > 0 && (
          <div className="mt-3 space-y-3 border-l-2 border-border pl-3">
            {replies.map(r => <CommentItem key={r.id} c={r} replies={[]} canAct={canAct} onReact={onReact} onReply={onReply} onDelete={onDelete} replyPending={replyPending} />)}
          </div>
        )}
        {replying && <div className="mt-2"><Composer autoFocus placeholder={`Reply to ${c.author}…`} pending={replyPending} onSend={async t => { await onReply(c.id, t); setReplying(false); }} /></div>}
      </div>
    </div>
  );
}
