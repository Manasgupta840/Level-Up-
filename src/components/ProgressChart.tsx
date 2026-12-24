type Counts = { correct: number; wrong: number; total: number }

/** Correct and wrong as shares of all questions. Each filled part stays at least a sliver wide. */
export function ResultBar({ correct, wrong, total, className = 'h-2' }: Counts & { className?: string }) {
  const width = (n: number) => ({ width: `max(3px, ${(n / Math.max(total, 1)) * 100}%)` })
  return (
    <span aria-hidden className={`flex gap-0.5 overflow-hidden rounded-full bg-sunken ${className}`}>
      {correct > 0 && <span className="rounded-r-full bg-fill-correct" style={width(correct)} />}
      {wrong > 0 && <span className="rounded-r-full bg-fill-wrong" style={width(wrong)} />}
    </span>
  )
}

const R = 70
const LENGTH = 2 * Math.PI * R
const GAP = 3
const MIN = 7 // Keeps the first few answers visible in a large question bank.

export function ProgressRing({ correct, wrong, total }: Counts) {
  const parts = [
    { name: 'Correct', count: correct, stroke: 'stroke-fill-correct' },
    { name: 'Wrong', count: wrong, stroke: 'stroke-fill-wrong' },
    { name: 'Not attempted', count: total - correct - wrong, stroke: 'stroke-sunken' },
  ].filter((p) => p.count > 0)
  const natural = parts.map((p) => (p.count / total) * LENGTH)
  const sizes = natural.map((n) => Math.max(n, MIN))
  // The largest part gives up the space that the small ones borrow.
  sizes[natural.indexOf(Math.max(...natural))] -= sizes.reduce((a, b) => a + b, 0) - LENGTH
  const gap = parts.length > 1 ? GAP : 0
  let start = 0
  return (
    <div className="relative size-48 shrink-0">
      <svg viewBox="0 0 168 168" className="size-full -rotate-90" role="img" aria-label={parts.map((p) => `${p.name} ${p.count}`).join(', ')}>
        {parts.map((p, i) => {
          const offset = start
          start += sizes[i]
          return (
            <circle key={p.name} cx="84" cy="84" r={R} fill="none" strokeWidth="18" className={p.stroke} strokeDasharray={`${sizes[i] - gap} ${LENGTH}`} strokeDashoffset={-offset - gap / 2}>
              <title>{`${p.name}: ${p.count} of ${total}`}</title>
            </circle>
          )
        })}
      </svg>
      <p className="pointer-events-none absolute inset-0 grid content-center text-center leading-tight">
        <span className="text-4xl font-bold">{correct + wrong}</span>
        <span className="text-sm text-muted">of {total}<br />attempted</span>
      </p>
    </div>
  )
}
