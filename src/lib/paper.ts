/* Picks the questions for a mock paper. Kept free of browser code so it is easy to test. */
import type { Level } from './data'

type Pick = { id: string; detail?: string }
export type Bank = { id: string; weightage: number; questions: Record<Level, Pick[]> }
export type Picked = { topic: string; level: Level; id: string }

/** Shares questions out by syllabus marks. A topic never gets more than it has. */
export function shareOut(total: number, topics: { id: string; weightage: number; available: number }[]) {
  const given: Record<string, number> = Object.fromEntries(topics.map((t) => [t.id, 0]))
  for (let n = 0; n < total; n++) {
    const claim = (t: (typeof topics)[number]) => t.weightage / (2 * given[t.id] + 1)
    const open = topics.filter((t) => given[t.id] < t.available)
    if (!open.length) break
    given[open.reduce((best, t) => (claim(t) > claim(best) ? t : best)).id]++
  }
  return given
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** `used` counts how often each question was in earlier papers, so new papers prefer fresh ones. */
export function buildPaper(total: number, mix: Record<Level, number>, banks: Bank[], used: Map<string, number>): Picked[] {
  const levels = Object.keys(mix) as Level[]
  const size = (b: Bank) => levels.reduce((n, l) => n + b.questions[l].length, 0)
  const shares = shareOut(total, banks.map((b) => ({ id: b.id, weightage: b.weightage, available: size(b) })))
  const left = { ...mix }
  const paper: Picked[] = []

  // Small banks choose first. Larger ones can then make up the easy, medium and hard totals.
  for (const bank of [...banks].sort((a, b) => size(a) - size(b))) {
    const pool = Object.fromEntries(levels.map((l) => [l, shuffle(bank.questions[l])])) as Record<Level, Pick[]>
    const details = new Map<string, number>()
    for (let n = 0; n < shares[bank.id]; n++) {
      const open = levels.filter((l) => pool[l].length)
      const wanted = open.filter((l) => left[l] > 0)
      let level = open[0]
      if (wanted.length) {
        let roll = Math.random() * wanted.reduce((sum, l) => sum + left[l], 0)
        level = wanted.find((l) => (roll -= left[l]) < 0) ?? wanted[0]
      }
      // Least used first, then the sub-topic seen least in this paper.
      const rank = (q: Pick) => (used.get(q.id) ?? 0) * 1000 + (details.get(q.detail ?? '') ?? 0)
      const q = pool[level].reduce((best, x) => (rank(x) < rank(best) ? x : best))
      pool[level] = pool[level].filter((x) => x !== q)
      details.set(q.detail ?? '', (details.get(q.detail ?? '') ?? 0) + 1)
      left[level]--
      paper.push({ topic: bank.id, level, id: q.id })
    }
  }
  return shuffle(paper)
}
