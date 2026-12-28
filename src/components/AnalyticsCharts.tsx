import { useState, type KeyboardEvent, type ReactNode } from 'react'
import type { Condition } from '../lib/analytics'

const share = (n: number, max: number) => `${Math.min(100, Math.max(0, (n / max) * 100))}%`

/* Column chart */

export type Series = { name: string; fill: string }
/** values: one per series, or null when there is nothing to show. text: the full reading, as a sentence. range: drawn as a band with a dot instead of a column. */
export type Column = { key: string | number; label: string; name: string; values: number[] | null; text: string; range?: { low: number; mean: number; high: number } }
type ColumnsProps = {
  title: string
  columns: Column[]
  series: Series[]
  /** From 0 to the last tick. */
  ticks: number[]
  unit?: string
  line?: { at: number; name: string }
}

/** Round numbers from 0 to just above the largest value. */
export function ticksFor(largest: number) {
  const rough = Math.max(largest, 1) / 4
  const size = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(1, ([1, 2, 5, 10].find((m) => m * size >= rough) ?? 10) * size)
  return Array.from({ length: Math.ceil(Math.max(largest, 1) / step) + 1 }, (_, i) => i * step)
}

/** Stacked columns. Pointing, tapping or the arrow keys show one column's exact values above the chart. */
export function Columns({ title, columns, series, ticks, unit = '', line }: ColumnsProps) {
  const [picked, setPicked] = useState<number>()
  const at = Math.min(picked ?? columns.length - 1, columns.length - 1)
  const max = ticks[ticks.length - 1]
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: columns.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setPicked(Math.min(columns.length - 1, Math.max(0, to)))
  }
  // Labels are thinned out so they never touch, always keeping the newest.
  const every = Math.ceil(columns.length / 5)
  return (
    <figure>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <figcaption className="font-semibold">{title}</figcaption>
        {series.length > 1 && (
          <ul className="flex gap-4 text-sm text-muted">
            {series.map((s) => <li key={s.name} className="flex items-center gap-1.5"><span aria-hidden className={`size-3 rounded-sm ${s.fill}`} />{s.name}</li>)}
          </ul>
        )}
      </div>
      <p aria-live="polite" className="mt-1 min-h-12 text-sm text-muted tabular-nums sm:min-h-6"><span className="font-semibold text-ink">{columns[at].name}:</span> {columns[at].text}</p>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${title}. Use the left and right arrow keys to read each column.`}
        onKeyDown={keys}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(undefined)}
        className="-mx-2 mt-1 flex rounded-md px-2 pt-3 pb-1"
      >
        <div aria-hidden className="relative h-40 w-9 shrink-0 text-xs text-muted tabular-nums">
          {ticks.map((t) => <span key={t} className="absolute right-2 translate-y-1/2 leading-none" style={{ bottom: share(t, max) }}>{t}{unit}</span>)}
        </div>
        <div aria-hidden className="min-w-0 flex-1">
          <div className="relative h-40">
            {ticks.map((t) => <span key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: share(t, max) }} />)}
            <div className="absolute inset-0 flex">
              {columns.map((c, i) => (
                <div key={c.key} onPointerEnter={() => setPicked(i)} onPointerDown={() => setPicked(i)} className={`relative flex min-w-0 flex-1 flex-col-reverse items-center gap-0.5 ${i === at && picked !== undefined ? 'bg-sunken' : ''}`}>
                  {c.range && (
                    <>
                      <span className="absolute left-1/2 w-3/5 max-w-6 -translate-x-1/2 rounded bg-chart-1/40" style={{ bottom: share(c.range.low, max), top: share(max - c.range.high, max) }} />
                      <span className="absolute left-1/2 size-3.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-chart-1 ring-2 ring-surface" style={{ bottom: share(c.range.mean, max) }} />
                    </>
                  )}
                  {c.values?.map((v, s) => v > 0 && <span key={s} className={`w-3/5 max-w-6 shrink-0 ${series[s].fill} ${c.values!.slice(s + 1).some((n) => n > 0) ? '' : 'rounded-t'}`} style={{ height: `max(2px, ${share(v, max)})` }} />)}
                </div>
              ))}
            </div>
            {line && (
              <span className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-muted" style={{ bottom: share(line.at, max) }}>
                <span className="absolute bottom-0.5 left-0 rounded-sm bg-surface px-1 text-xs text-muted">{line.name}</span>
              </span>
            )}
          </div>
          <div className="mt-1.5 flex text-xs text-muted tabular-nums">
            {columns.map((c, i) => <span key={c.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">{(columns.length - 1 - i) % every === 0 && c.label}</span>)}
          </div>
        </div>
      </div>
      <details className="mt-2 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-brand hover:underline">Show as a list</summary>
        <ul className="space-y-1 pb-2 tabular-nums">
          {columns.map((c) => <li key={c.key}><span className="font-semibold">{c.name}:</span> {c.text}</li>)}
        </ul>
      </details>
    </figure>
  )
}

/* Ranges */

/** A likely range on a scale, with the best estimate as a dot. */
export function RangeBar({ low, high, mean, max, line, tall }: { low: number; high: number; mean: number; max: number; line?: number; tall?: boolean }) {
  return (
    <span aria-hidden className={`relative block rounded-full bg-sunken ${tall ? 'h-4' : 'h-2.5'}`}>
      <span className="absolute inset-y-0 rounded-full bg-chart-1/40" style={{ left: share(low, max), right: share(max - high, max) }} />
      {line !== undefined && <span className="absolute -inset-y-2 border-l-2 border-dashed border-ink" style={{ left: share(line, max) }} />}
      <span className={`absolute top-1/2 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-surface ${tall ? 'size-5' : 'size-3.5'}`} style={{ left: share(mean, max) }} />
    </span>
  )
}

/* Conditions of a sub-topic */

export const CONDITIONS: Record<Condition, { name: string; box: string }> = {
  new: { name: 'Not started', box: 'border-dashed border-control text-muted' },
  few: { name: 'Too few answers', box: 'border-control' },
  weak: { name: 'Weak', box: 'border-chart-1/50 bg-chart-1/10' },
  middle: { name: 'Getting there', box: 'border-chart-1/60 bg-chart-1/25' },
  strong: { name: 'Strong', box: 'border-chart-1 bg-chart-1/50' },
  due: { name: 'Due for revision', box: 'border-chart-2 bg-chart-2/15' },
}
const FILLED: Partial<Record<Condition, number>> = { weak: 1, middle: 2, strong: 3 }

/** Its shape says the same as the colour. */
export function ConditionMark({ condition }: { condition: Condition }) {
  return (
    <svg aria-hidden viewBox="0 0 14 14" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {condition === 'due' ? (
        <path d="M12 7a5 5 0 1 1-1.5-3.6M12 1.5v2.7H9.3" />
      ) : condition === 'new' || condition === 'few' ? (
        <circle cx="7" cy="7" r="5" strokeDasharray={condition === 'new' ? '2 2.2' : undefined} />
      ) : (
        [0, 1, 2].map((i) => <rect key={i} x={i * 5} y={9 - i * 4} width="4" height={5 + i * 4} rx="1" stroke="none" fill="currentColor" opacity={i < FILLED[condition]! ? 1 : 0.25} />)
      )}
    </svg>
  )
}

export const Card = ({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) => (
  <section aria-labelledby={id} className="mt-8">
    <h2 id={id} className="scroll-mt-4 text-xl font-bold">{title}</h2>
    {note && <p className="mt-1 max-w-[70ch] text-muted">{note}</p>}
    {children}
  </section>
)
