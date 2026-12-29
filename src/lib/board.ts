/* The leaderboard: counting scores, ranking, and what this device knows about the student's own entry.
   Sending and fetching is in cloud.ts. */
import { useSyncExternalStore } from 'react'
import { LEVELS, examId, exams, topics } from './data'
import { answersIn, firstOf, type State } from './store'

/** s: solved, c: correct, d: "day:solved:correct," for each of the last 30 days with answers. */
export type Score = { s: number; c: number; d: string }
export type Entry = Score & { /** Display name. */ n: string }
/** Keyed by account id. */
export type Entries = Record<string, Entry>

/* Scores */

const DAY = 86_400_000
const INDIA = 5.5 * 3_600_000
const DAYS_KEPT = 30
/** Days since 1970, in Indian time. */
export const dayOf = (t: number) => Math.floor((t + INDIA) / DAY)

/** Counts the first result of every question once, on the day it was first checked. */
export function scoreOf(progress: State, now = Date.now()): Score {
  const today = dayOf(now)
  const days = new Map<number, [number, number]>()
  const score = { s: 0, c: 0 }
  for (const t of topics)
    for (const l of LEVELS)
      for (const [id, a] of Object.entries(answersIn(progress, t.id, l))) {
        const first = firstOf(a)
        if (!first || id.startsWith('sample-')) continue
        score.s++
        if (first.f) score.c++
        const day = Math.min(dayOf(first.ft), today) // A clock that was ahead must not hide answers.
        if (day <= today - DAYS_KEPT) continue
        const [s, c] = days.get(day) ?? [0, 0]
        days.set(day, [s + 1, c + (first.f ? 1 : 0)])
      }
  return { ...score, d: [...days].sort(([a], [b]) => a - b).map(([day, [s, c]]) => `${day}:${s}:${c},`).join('') }
}
export const signatureOf = (s: Score) => `${s.s}/${s.c}/${s.d}`

/* Ranking */

export type Period = 7 | 30 | 'all'
export type Sort = 'solved' | 'correct' | 'incorrect'
export type Row = { id: string; name: string; rank: number; solved: number; correct: number; incorrect: number; accuracy: number }

function count(e: Entry, period: Period, today: number) {
  let [solved, correct] = period === 'all' ? [e.s, e.c] : [0, 0]
  if (period !== 'all')
    for (const part of e.d.split(',')) {
      const [day, s, c] = part.split(':').map(Number)
      if (day > today - period && day <= today) {
        solved += s
        correct += Math.min(c, s)
      }
    }
  return { solved, correct, incorrect: solved - correct, accuracy: solved ? correct / solved : 0 }
}

/** Equal results share a rank. Students with no answers in the period come last, with rank 0. */
export function rank(entries: Entries, period: Period, sort: Sort, now = Date.now()): Row[] {
  const today = dayOf(now)
  const rows = Object.entries(entries)
    .map(([id, e]) => ({ id, name: e.n, rank: 0, ...count(e, period, today) }))
    .sort((a, b) => Number(b.solved > 0) - Number(a.solved > 0) || b[sort] - a[sort] || b.accuracy - a.accuracy || a.name.localeCompare(b.name))
  rows.forEach((r, i) => {
    if (!r.solved) return
    const above = rows[i - 1]
    r.rank = above && above[sort] === r[sort] && above.accuracy === r.accuracy ? above.rank : i + 1
  })
  return rows
}

/* Display name. The same limits are in firestore.rules. */

export const NAME_LIMIT = 24
export const tidyName = (name: string) => name.normalize('NFC').trim().replace(/\s+/g, ' ')
export function nameProblem(name: string) {
  if ([...name].length < 2) return 'Use at least 2 letters or numbers.'
  if (name.length > NAME_LIMIT) return `Use at most ${NAME_LIMIT} characters.`
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]*[\p{L}\p{M}\p{N}.]$/u.test(name)) return 'Use only letters, numbers, spaces, dots, hyphens and underscores, starting with a letter or number.'
  return ''
}

/* This student's own membership, kept on the device */

type Board = {
  owner?: string
  /** Display name, null when not on the board, undefined when not known on this device yet. */
  name?: string | null
  /** The score last sent, and when. */
  sent?: string
  sentAt: number
}
/** One per exam. The first exam keeps the name it had when it was the only one. */
const keyFor = (exam: string) => (exam === exams[0].examId ? 'levelup:board' : `levelup:board:${exam}`)
const KEY = keyFor(examId)
const listeners = new Set<() => void>()
let state = read()

function read(): Board {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (saved && typeof saved === 'object') return { sentAt: 0, ...saved }
  } catch {
    // Nothing saved yet, or storage is blocked. Start fresh.
  }
  return { sentAt: 0 }
}

function update(next: Board) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage is blocked. The board is looked up again next time.
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = read()
  listeners.forEach((l) => l())
})

export const getBoard = () => state
export const useBoard = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

export function claimBoard(uid: string) {
  if (state.owner !== uid) update({ owner: uid, sentAt: 0 })
}

export function setMembership(uid: string, name: string | null | undefined, sent?: Score) {
  if (state.owner !== uid) return
  update({ ...state, name, ...(sent && { sent: signatureOf(sent), sentAt: Date.now() }) })
}

/** Forgets every exam's board. */
export function forgetBoard() {
  try {
    for (const e of exams) localStorage.removeItem(keyFor(e.examId))
  } catch {
    // Storage is blocked, so nothing was kept.
  }
  state = { sentAt: 0 }
  listeners.forEach((l) => l())
}
