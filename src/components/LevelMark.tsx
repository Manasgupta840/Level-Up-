import type { Level } from '../lib/data'

const COLOR: Record<Level, string> = { easy: 'text-easy', medium: 'text-medium', hard: 'text-hard' }
const BARS: Record<Level, number> = { easy: 1, medium: 2, hard: 3 }

/** One, two or three bars, so the level does not depend on colour alone. */
export function LevelMark({ level, off }: { level: Level; off?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 14 14" className={`size-3.5 shrink-0 ${off ? 'text-muted' : COLOR[level]}`} fill="currentColor">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i * 5} y={9 - i * 4} width="4" height={5 + i * 4} rx="1" opacity={i < BARS[level] ? 1 : 0.28} />
      ))}
    </svg>
  )
}
