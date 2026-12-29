/* Study time and the daily goal. Kept apart from answers and notes, so none can overwrite another. */
import { useEffect, useSyncExternalStore } from 'react'
import { dayOf } from './board'
import { examId, isFirstExam, topics } from './data'

export type Kind = 'read' | 'practice'
/** Seconds. read: by "topic/sub-topic", practice: by topic, and both again by day (see dayOf).
    Days belong to an exam: "20815" for the first one, "ib-acio/20815" for others. */
export type Totals = Record<Kind | 'readDays' | 'practiceDays', Record<string, number>>
type State = {
  /** What the account had when last fetched, plus what this device sent since. Empty for guests. */
  synced: Totals
  /** Not in the account yet. Only this part is sent, and the account adds it up, so two devices never overwrite each other. */
  pending: Totals
  goal: number
  goalAt: number
  /** The goal still has to be saved to the account. */
  goalDirty: boolean
  owner?: string
}

export const GOALS = [10, 20, 30, 50]
export const PARTS = ['read', 'practice', 'readDays', 'practiceDays'] as const
const KEY = 'levelup:time'
const listeners = new Set<() => void>()
const goalListeners = new Set<() => void>()
const noTime = (): Totals => ({ read: {}, practice: {}, readDays: {}, practiceDays: {} })
const empty = (): State => ({ synced: noTime(), pending: noTime(), goal: 20, goalAt: 0, goalDirty: false })
let state = read() ?? empty()

/** Undefined when nothing is saved or storage is blocked. */
function read(): State | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (saved && typeof saved === 'object') return { ...empty(), ...saved, synced: cleanTotals(saved.synced), pending: cleanTotals(saved.pending) }
  } catch {
    // Nothing saved yet, or storage is blocked.
  }
}

/** Reads storage again first, because time added in another tab must not be lost. */
function update(change: (s: State) => State) {
  state = change(read() ?? state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage is blocked or full. Time still counts until the page is closed.
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = read() ?? empty()
  listeners.forEach((l) => l())
})

export function cleanTotals(from: unknown): Totals {
  const source = (from ?? {}) as Partial<Record<string, Record<string, unknown>>>
  const totals = noTime()
  for (const part of PARTS)
    for (const [k, n] of Object.entries(source[part] ?? {})) if (typeof n === 'number' && Number.isFinite(n) && n > 0) totals[part][k] = n
  return totals
}

function add(a: Totals, b: Totals, sign = 1): Totals {
  const sum = noTime()
  for (const part of PARTS)
    for (const k of new Set([...Object.keys(a[part]), ...Object.keys(b[part])])) {
      const n = (a[part][k] ?? 0) + sign * (b[part][k] ?? 0)
      if (n > 0) sum[part][k] = n
    }
  return sum
}

export const useTime = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

const DAY_PREFIX = isFirstExam ? '' : `${examId}/`
/** Time spent on this exam, with plain days. */
export function totalsOf(s: State): Totals {
  const all = add(s.synced, s.pending)
  const mine = noTime()
  for (const part of ['read', 'practice'] as const)
    for (const [k, n] of Object.entries(all[part])) if (topics.some((t) => t.id === k.split('/')[0])) mine[part][k] = n
  for (const part of ['readDays', 'practiceDays'] as const)
    for (const [k, n] of Object.entries(all[part])) {
      const day = k.startsWith(DAY_PREFIX) ? k.slice(DAY_PREFIX.length) : ''
      if (/^\d+$/.test(day)) mine[part][day] = n
    }
  return mine
}

export function setGoal(goal: number) {
  update((s) => ({ ...s, goal, goalAt: Date.now(), goalDirty: !!s.owner }))
  if (state.owner) goalListeners.forEach((l) => l())
}

/* The timer */

const IDLE = 2 * 60_000 // Without scrolling, clicking or typing for this long, the student has probably left.
const SAVE_EVERY = 15
const SIGNS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchmove'] as const
const running = new Set<() => void>()

/** Saves what the open page has counted so far. */
export const flushTimer = () => running.forEach((flush) => flush())

/** Counts time while the page is visible and in use. */
export function useStudyTimer(kind: Kind, key: string, on = true) {
  useEffect(() => {
    if (!on) return
    let last = Date.now()
    let active = last
    let ms = 0
    const flush = () => {
      const seconds = Math.floor(ms / 1000)
      if (!seconds) return
      ms -= seconds * 1000
      const day = DAY_PREFIX + dayOf(Date.now())
      const spent: Totals = { ...noTime(), [kind]: { [key]: seconds }, [`${kind}Days`]: { [day]: seconds } }
      update((s) => ({ ...s, pending: add(s.pending, spent) }))
    }
    const timer = setInterval(() => {
      const now = Date.now()
      const gap = now - last
      last = now
      // A long gap means the laptop slept or the browser paused the page.
      if (document.visibilityState === 'visible' && now - active < IDLE && gap > 0 && gap < 5000) ms += gap
      if (ms >= SAVE_EVERY * 1000) flush()
    }, 1000)
    const used = () => {
      active = Date.now()
    }
    const visibility = () => {
      if (document.visibilityState === 'hidden') flush()
      else last = active = Date.now()
    }
    SIGNS.forEach((s) => window.addEventListener(s, used, { passive: true, capture: true }))
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', flush)
    running.add(flush)
    return () => {
      flush()
      running.delete(flush)
      clearInterval(timer)
      SIGNS.forEach((s) => window.removeEventListener(s, used, { capture: true }))
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', flush)
    }
  }, [kind, key, on])
}

/* Used by account syncing (cloud.ts) */

/** The latest state, including what other tabs have added or sent. */
export const getTime = () => (state = read() ?? state)
export const unsentSeconds = () => [...Object.values(state.pending.readDays), ...Object.values(state.pending.practiceDays)].reduce((a, b) => a + b, 0)

export function onGoalChange(l: () => void) {
  goalListeners.add(l)
  return () => goalListeners.delete(l)
}

/** Called after sign-in. A guest's time joins the account; another account's is dropped. */
export function claimTime(uid: string) {
  if (getTime().owner === uid) return
  update((s) => (s.owner ? { ...empty(), owner: uid } : { ...s, owner: uid, goalDirty: s.goalAt > 0 }))
}

/** Takes the account's totals. The latest goal wins. */
export function mergeTime(uid: string, remote: Record<string, unknown>) {
  update((s) => {
    if (s.owner !== uid) return s
    const { goal, goalAt } = remote
    const newer = typeof goal === 'number' && GOALS.includes(goal) && typeof goalAt === 'number' && goalAt > s.goalAt
    return { ...s, synced: cleanTotals(remote), ...(newer && { goal, goalAt, goalDirty: false }) }
  })
}

/** Moves what was sent from pending to synced. Time counted in the meantime stays pending. */
export function markTimeSent(uid: string, sent: Totals, goalAt: number) {
  update((s) => (s.owner !== uid ? s : { ...s, synced: add(s.synced, sent), pending: add(s.pending, sent, -1), goalDirty: s.goalDirty && s.goalAt !== goalAt }))
}

export const forgetTime = () => update(empty)
