import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Where the button is, as a share of the free space, so it also fits another window size. */
type Place = { x: number; y: number }
const EDGE = 4
const DRAG = 6 // A shorter movement is still a click.
const STEP = 24
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, Math.max(min, max)))
export const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

function read(key: string): Place | null {
  try {
    const { x, y } = JSON.parse(localStorage.getItem(key) ?? '')
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null
  } catch {
    return null
  }
}

/** Lets a student drag a round button anywhere on the screen, or move it with the arrow keys. The place is remembered on this device.
    `at` is null until it has been moved, so the page can choose the first place. */
export function useFloating(key: string, size: number) {
  const [place, setPlace] = useState(() => read(key))
  const [, redraw] = useState(0)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const last = useRef(place)

  useEffect(() => {
    const resized = () => redraw((n) => n + 1)
    window.addEventListener('resize', resized)
    return () => window.removeEventListener('resize', resized)
  }, [])

  const room = () => ({ x: document.documentElement.clientWidth - size, y: innerHeight - size })
  const moveTo = (left: number, top: number) => {
    const { x, y } = room()
    last.current = { x: clamp(left, EDGE, x - EDGE) / x, y: clamp(top, headerHeight() + EDGE, y - EDGE) / y }
    setPlace(last.current)
  }
  const keep = () => {
    try {
      localStorage.setItem(key, JSON.stringify(last.current))
    } catch {
      // Storage is blocked. The place still holds for this page.
    }
  }

  const { x, y } = room()
  const end = () => {
    if (drag.current?.moved) keep()
    drag.current = null
  }
  return {
    at: place && { left: clamp(place.x * x, EDGE, x - EDGE), top: clamp(place.y * y, headerHeight() + EDGE, y - EDGE) },
    /** True for the click that ends a drag. */
    wasDragged: () => dragged.current,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        dragged.current = false
        if (e.button !== 0) return
        const { left, top } = e.currentTarget.getBoundingClientRect()
        drag.current = { x: e.clientX, y: e.clientY, left, top, moved: false }
        e.currentTarget.setPointerCapture(e.pointerId)
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const d = drag.current
        if (!d) return
        const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
        if (!d.moved && Math.hypot(dx, dy) < DRAG) return
        d.moved = dragged.current = true
        moveTo(d.left + dx, d.top + dy)
      },
      onPointerUp: end,
      onPointerCancel: end,
      onKeyDown(e: KeyboardEvent<HTMLElement>) {
        dragged.current = false
        const move = MOVES[e.key]
        if (!move) return
        e.preventDefault()
        const { left, top } = e.currentTarget.getBoundingClientRect()
        moveTo(left + move[0], top + move[1])
        keep()
      },
    },
  }
}
