import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation } from 'react-router'
import { useAccount, useAiVisible } from '../lib/account'
import { headerHeight, useFloating } from '../lib/floating'
import { NOTE_LIMIT, drafts, setNote, useKept, useStudy } from '../lib/study'

const ICON = 48
const GAP = 12
const WIDTH = 448

/** The popup beside an icon that was moved: above or below it, where there is more room. Phones have one fixed place. */
function popupAt({ left, top }: { left: number; top: number }) {
  const width = document.documentElement.clientWidth
  if (width < 640) return undefined
  const above = top - headerHeight() - 2 * GAP
  const below = innerHeight - top - ICON - 2 * GAP
  return {
    position: 'fixed' as const,
    left: Math.max(GAP, Math.min(left + ICON - WIDTH, width - WIDTH - GAP)),
    height: `min(32rem, ${Math.max(above, below)}px)`,
    ...(above >= below ? { bottom: innerHeight - top + GAP } : { top: top + ICON + GAP }),
  }
}

/** A floating icon that opens the student's note. The note is kept only when they press Save, so typing sends nothing. The icon can be dragged anywhere. */
export function Notes({ id }: { id: string }) {
  const note = useStudy()[id]?.n ?? ''
  const kept = useKept()
  const { user, sync } = useAccount()
  const aiVisible = useAiVisible()
  const { hash } = useLocation()
  const [open, setOpen] = useState(hash === '#notes')
  const [draft, setDraft] = useState(() => drafts.get(id))
  const box = useRef<HTMLTextAreaElement>(null)
  const icon = useRef<HTMLButtonElement>(null)
  const { at, wasDragged, handlers } = useFloating('levelup:notes-at', ICON)
  const text = draft ?? note
  const unsaved = text !== note

  // Unsaved text stays when the popup closes or another topic opens. Only leaving the site would lose it.
  useEffect(() => {
    if (unsaved) drafts.set(id, text)
    else drafts.delete(id)
  }, [id, unsaved, text])
  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  useEffect(() => {
    if (open) box.current?.focus({ preventScroll: true })
  }, [open])

  const close = () => {
    flushSync(() => setOpen(false))
    icon.current?.focus({ preventScroll: true })
  }
  const save = () => {
    setNote(id, text)
    setDraft(undefined)
  }
  const failed = !kept || (!unsaved && !!user && sync === 'failed')
  const status = !kept
    ? 'This browser could not save your note. Copy it somewhere safe before you leave.'
    : unsaved
      ? 'You have unsaved changes.'
      : !note
        ? 'Notes are private.'
        : !user
          ? 'Saved in this browser only. Sign in to keep notes in your account.'
          : { saving: 'Saving…', saved: 'Saved to your account.', failed: 'Not in your account yet. Your note is safe in this browser.' }[sync]

  return (
    <div style={at ?? undefined} className={`fixed flex flex-col items-end gap-3 ${open || at ? 'z-[15]' : ''} ${at ? '' : aiVisible ? 'right-4 bottom-20 ai-open:right-[calc(var(--ai-width)+1rem)] ai-open:bottom-4' : 'right-4 bottom-4'}`}>
      {open && (
        <section
          id="notes"
          style={at ? popupAt(at) : undefined}
          aria-labelledby="notes-title"
          onKeyDown={(e) => e.key === 'Escape' && close()}
          className="flex h-[min(32rem,calc(100dvh-var(--header)-10.5rem))] w-[28rem] flex-col rounded-lg border border-control bg-surface shadow-xl max-sm:fixed max-sm:inset-x-3 max-sm:bottom-3 max-sm:h-[70dvh] max-sm:w-auto"
        >
          <div className="flex shrink-0 items-center justify-between py-1 pr-1 pl-4">
            <h2 id="notes-title" className="font-semibold">Your notes</h2>
            <button type="button" aria-label="Minimise notes" onClick={close} className="grid size-11 place-items-center rounded-md hover:bg-sunken">
              <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4.5 14.5h11" /></svg>
            </button>
          </div>
          <textarea
            ref={box}
            aria-labelledby="notes-title"
            aria-describedby="notes-status"
            value={text}
            maxLength={NOTE_LIMIT}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write what you want to remember."
            className="mx-4 min-h-0 flex-1 resize-none rounded-md border border-control bg-page px-3 py-2 placeholder:text-muted"
          />
          <div className="flex shrink-0 items-center justify-between gap-4 p-4">
            <div className="min-w-0 text-sm">
              <p id="notes-status" role="status" className={failed ? 'font-medium text-wrong' : 'text-muted'}>{status}</p>
              {text.length >= NOTE_LIMIT * 0.9 && <p className="text-muted tabular-nums">{text.length.toLocaleString('en-IN')} of {NOTE_LIMIT.toLocaleString('en-IN')} characters used</p>}
            </div>
            <button type="button" disabled={!unsaved} onClick={save} className="min-h-11 shrink-0 rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90 disabled:cursor-not-allowed disabled:bg-sunken disabled:text-muted disabled:opacity-100">Save</button>
          </div>
        </section>
      )}
      <button
        ref={icon}
        type="button"
        aria-expanded={open}
        aria-label={`Your notes${unsaved ? ', not saved' : ''}`}
        aria-describedby={open ? undefined : 'notes-tip'}
        {...handlers}
        onClick={() => {
          if (wasDragged()) return
          if (open) close()
          else setOpen(true)
        }}
        className={`peer relative grid size-12 touch-none select-none active:cursor-grabbing place-items-center rounded-full border border-control bg-surface text-brand shadow-lg hover:bg-brand-soft ${open ? 'max-sm:hidden' : ''}`}
      >
        <svg aria-hidden viewBox="0 0 20 20" className="size-5.5" fill={note ? 'var(--brand-soft)' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 2.5h12v10l-5 5H4zM16 12.5h-5v5M7 6.5h6M7 9.5h4" />
        </svg>
        {unsaved && <span className="absolute top-0 right-0 size-3.5 rounded-full border-2 border-surface bg-medium" />}
      </button>
      {!open && (
        // Beside the icon, on the side with room for it.
        <span id="notes-tip" role="tooltip" className={`pointer-events-none absolute bottom-2 hidden rounded-md bg-ink px-3 py-1 text-sm font-medium whitespace-nowrap text-page peer-hover:block peer-focus-visible:block peer-active:hidden ${at && at.left < 240 ? 'left-full ml-2' : 'right-full mr-2'}`}>
          {note ? 'Open your notes' : 'Add notes'}. Drag to move
        </span>
      )}
    </div>
  )
}
