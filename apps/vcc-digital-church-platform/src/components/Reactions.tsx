import { useState } from 'react';
import { REACTIONS } from '../lib/engagement.functions';

/** Shows each emoji with its count, and lets members tap to react. */
export function ReactionBar({ counts, mine, onReact, compact }: {
  counts: Record<string, number>; mine: string | null; onReact: (r: (typeof REACTIONS)[number]) => void; compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const used = REACTIONS.filter(r => (counts[r] ?? 0) > 0);
  const size = compact ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {used.map(r => (
        <button key={r} onClick={() => onReact(r)}
          className={`rounded-full ring-1 ${size} ${mine === r ? 'bg-primary/10 ring-primary' : 'bg-background ring-border'}`}>
          {r} <span className="font-semibold">{counts[r]}</span>
        </button>
      ))}
      <div className="relative">
        <button onClick={() => setOpen(o => !o)} className={`rounded-full bg-muted text-muted-foreground ring-1 ring-border hover:bg-muted/70 ${size}`}>
          {mine ? 'Change' : '👍 Like / React'}
        </button>
        {open && (
          <div className="absolute bottom-full left-0 z-20 mb-1 flex max-w-[calc(100vw-2rem)] flex-wrap gap-1 rounded-full border border-border bg-card p-1 shadow-lg">
            {REACTIONS.map(r => (
              <button key={r} onClick={() => { onReact(r); setOpen(false); }}
                className={`grid h-8 w-8 place-items-center sm:h-9 sm:w-9 rounded-full text-xl transition hover:scale-125 ${mine === r ? 'bg-primary/10' : ''}`}>{r}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const EMOJIS = ['👍', '🙏', '❤️', '🙌', '🔥', '😊', '😂', '😮', '👏', '✝️', '📖', '🎉', '💯'];

export function EmojiPicker({ onPick }: { onPick: (e: string) => void }) {
  return (
    <div className="flex flex-wrap gap-0.5">
      {EMOJIS.map(e => (
        <button key={e} type="button" onClick={() => onPick(e)} className="grid h-7 w-7 place-items-center rounded text-base hover:bg-muted">{e}</button>
      ))}
    </div>
  );
}
