import { useEffect, useState, type RefObject } from 'react'
import { SELECTION_LIMIT, type Passage } from '../lib/aiContext'

export function AiIcon() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-4.5 shrink-0" fill="currentColor">
      <path d="M8 2.5l1.7 4.8L14.5 9l-4.8 1.7L8 15.5l-1.7-4.8L1.5 9l4.8-1.7zM15.5 12l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" />
    </svg>
  )
}

const HEIGHT = 44
const HALF_WIDTH = 60
/** Room for the handles that phones draw under a selection. */
const HANDLES = 28

/** The part of the selection that is inside an element. It has to start there. */
function rangeIn(element: HTMLElement | null) {
  const selection = getSelection()
  if (!element || !selection?.rangeCount || selection.isCollapsed) return null
  const range = selection.getRangeAt(0)
  if (!element.contains(range.startContainer)) return null
  if (element.contains(range.endContainer)) return { range, text: selection.toString().trim() }
  // A triple click on the last paragraph ends just after the element.
  const inside = range.cloneRange()
  inside.setEnd(element, element.childNodes.length)
  const copy = inside.cloneContents()
  copy.querySelectorAll('button').forEach((b) => b.remove())
  return { range: inside, text: (copy.textContent ?? '').trim() }
}

/** Where to show the button, in the window. Null when the selection is scrolled away. */
function placeFor(range: Range, touch: boolean) {
  const box = range.getBoundingClientRect()
  const top = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 8
  const bottom = innerHeight - HEIGHT - 8
  if (box.bottom < top || box.top > innerHeight) return null
  const above = box.top - HEIGHT - 8
  // Phones show their own copy menu above the selection.
  const y = !touch && above >= top ? above : box.bottom + (touch ? HANDLES : 8)
  const x = box.left + box.width / 2
  return { top: Math.max(top, Math.min(y, bottom)), left: Math.max(HALF_WIDTH + 8, Math.min(x, document.documentElement.clientWidth - HALF_WIDTH - 8)) }
}

/** The last heading before the selection. */
function headingBefore(element: HTMLElement, range: Range) {
  const headings = [...element.querySelectorAll('h2, h3')].filter((h) => h.compareDocumentPosition(range.startContainer) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY))
  return headings.at(-1)?.textContent ?? undefined
}

const short = (text: string) => {
  const line = text.replace(/\s+/g, ' ')
  return line.length > 60 ? `${line.slice(0, 60).trimEnd()}…` : line
}

/** Appears over the text a student selects in an article or a question. */
export function AskAiButton({ within, onAsk }: { within: RefObject<HTMLElement | null>; onAsk: (passage: Passage) => void }) {
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null)
  useEffect(() => {
    let dragging = false
    let touch = matchMedia('(pointer: coarse)').matches
    const update = () => {
      const found = dragging ? null : rangeIn(within.current)
      setPlace(found && found.text.length > 2 ? placeFor(found.range, touch) : null)
    }
    const down = (e: PointerEvent) => {
      touch = e.pointerType !== 'mouse'
      // With a mouse it waits until the selection is finished, so it is not in the way.
      dragging = !touch && e.button === 0
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      update()
    }
    document.addEventListener('pointerdown', down)
    document.addEventListener('pointerup', up)
    document.addEventListener('pointercancel', up)
    document.addEventListener('selectionchange', update)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', up)
      document.removeEventListener('selectionchange', update)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [within])

  if (!place) return null
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        // Keeps the text selected.
        e.preventDefault()
        e.nativeEvent.stopImmediatePropagation()
      }}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        const found = rangeIn(within.current)
        if (!found) return
        const { range, text } = found
        onAsk({ title: `“${short(text)}”`, text: text.slice(0, SELECTION_LIMIT), section: headingBefore(within.current!, range) })
        getSelection()?.removeAllRanges()
      }}
      style={place}
      className="fixed z-20 flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-md bg-brand px-4 font-semibold whitespace-nowrap text-on-brand shadow-lg select-none hover:opacity-90"
    >
      <AiIcon /> Ask AI
    </button>
  )
}
