import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useAiVisible } from '../lib/account'
import { AiChat, type Picked } from './AiChat'
import { AiIcon } from './AskAiButton'

const Ask = createContext<((pick: Picked) => void) | null>(null)
/** Asks the AI beside the page about something on it. Null where there is no AI, such as in a running mock test or for guests. */
export const useAskAi = () => useContext(Ask)

const CLOSED = 'levelup:ai-closed'
const wasClosed = () => {
  try {
    return localStorage.getItem(CLOSED) === '1'
  } catch {
    return false
  }
}
const isLarge = () => matchMedia('(width >= 64rem)').matches

/** A paragraph, heading or similar near the middle of the screen. Large boxes around the text would not show how far it moves. */
function textInView() {
  const { left } = document.getElementById('main')!.getBoundingClientRect()
  for (let d = 0; d < innerHeight / 3; d += 12)
    for (const y of [innerHeight / 2 + d, innerHeight / 2 - d])
      // Some pages are centred, so the text may start further in.
      for (const x of [left + 80, left + 200, left + 320]) {
        const found = document.elementFromPoint(x, y)?.closest('#main :is(p, h1, h2, h3, li, pre, tr, label)')
        if (found) return found
      }
  return null
}

/** Opening or closing the window makes the page narrower or wider. This keeps the text being read where it is. */
function keepPlace(change: () => void) {
  const read = scrollY > 0 ? textInView() : null
  const before = read?.getBoundingClientRect().top ?? 0
  const root = document.documentElement
  root.style.overflowAnchor = 'none' // The browser would otherwise correct it a second time.
  flushSync(change)
  if (read?.isConnected) window.scrollBy({ top: read.getBoundingClientRect().top - before, behavior: 'instant' })
  requestAnimationFrame(() => requestAnimationFrame(() => root.style.removeProperty('overflow-anchor')))
}

/** A page with the AI in a window beside it. On large screens the window fills the side, from the header down, and index.css makes room for it.
    On phones and tablets it opens over the lower part of the screen. `article` is the one that is open, as "topic/sub-topic". */
export function BesideAi({ children, article }: { children: ReactNode; article?: string }) {
  const enabled = useAiVisible()
  const [side, setSide] = useState(() => !wasClosed()) // On large screens.
  const [sheet, setSheet] = useState(false) // On small ones.
  const [picked, setPicked] = useState<Picked | null>(null)
  const panel = useRef<HTMLElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)

  const show = useCallback((open: boolean) => {
    if (!isLarge()) return flushSync(() => setSheet(open))
    keepPlace(() => setSide(open))
    try {
      if (open) localStorage.removeItem(CLOSED)
      else localStorage.setItem(CLOSED, '1')
    } catch {
      // Storage is blocked. The choice still holds for this page.
    }
  }, [])
  const openAi = useCallback((pick?: Picked) => {
    if (pick) setPicked(pick)
    show(true)
    panel.current?.focus({ preventScroll: true })
  }, [show])
  const closeAi = () => {
    show(false)
    launcher.current?.focus({ preventScroll: true })
  }

  return (
    <Ask value={enabled ? openAi : null}>
      {children}
      {enabled && (
        <>
          <section
            ref={panel}
            tabIndex={-1}
            aria-labelledby="ai-title"
            data-ai-side={side || undefined}
            className={`${sheet ? 'flex' : 'hidden'} ${side ? 'lg:flex' : 'lg:hidden'} fixed inset-x-0 bottom-0 z-10 h-[60dvh] flex-col rounded-t-lg border border-line bg-page shadow-lg outline-none lg:top-(--header) lg:left-auto lg:h-auto lg:w-(--ai-width) lg:rounded-none lg:border-y-0 lg:border-r-0 lg:shadow-none`}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-surface py-1 pr-1 pl-4">
              <h2 id="ai-title" className="flex items-center gap-2 font-semibold"><AiIcon /> Ask AI</h2>
              <button type="button" aria-label="Close Ask AI" onClick={closeAi} className="min-h-11 rounded-md px-4 font-semibold hover:bg-sunken">Close</button>
            </div>
            <div data-chat-panel className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4">
              <AiChat beside={{ article, picked, onTaken: () => setPicked(null) }} />
            </div>
          </section>
          {sheet && <div className="h-[60dvh] lg:hidden" />}
          <button ref={launcher} type="button" onClick={() => openAi()} className={`fixed right-4 bottom-4 flex min-h-12 items-center gap-2 rounded-md bg-brand px-4 font-semibold text-on-brand shadow-lg hover:opacity-90 ${sheet ? 'max-lg:invisible' : ''} ${side ? 'lg:invisible' : ''}`}>
            <AiIcon /> Ask AI
          </button>
        </>
      )}
    </Ask>
  )
}
