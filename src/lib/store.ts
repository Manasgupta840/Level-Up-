import { useSyncExternalStore } from 'react'
import { LEVELS, allTopics, examId, type Level } from './data'

/** s: selected option (-1 when cleared), c: checked, r: was right, t: time of the last change.
    f: was right the first time, ft: when that was. These stay when the question is tried again or cleared.
    p: was right the last time before this, pt: when that was. Only tries at least a day apart, for Analytics. */
export type Answer = { s: number; c: boolean; r: boolean; t: number; f?: boolean; ft?: number; p?: boolean; pt?: number }
type First = { f: boolean; ft: number }
export type SetAnswers = Record<string, Answer>
/** b: saved for later (false once removed), bt: time of that change. Kept apart from answers, so neither can overwrite the other. */
export type Bookmark = { b: boolean; bt: number }
export type SetBookmarks = Record<string, Bookmark>
export type Place = { topic: string; level: Level; page: number }
export type State = {
  /** Keyed by "topic/level", then by question id. */
  answers: Record<string, SetAnswers>
  /** Questions saved for later, keyed the same way. */
  saved: Record<string, SetBookmarks>
  /** Where the student was, from before there were several exams. */
  last?: Place
  /** The same, by exam id. */
  places?: Record<string, Place>
  /** The signed-in account this progress belongs to. Missing for guests. */
  owner?: string
  /** Question ids that still have to be saved to the account. */
  dirty: Record<string, string[]>
  /** The same, for saved questions. */
  dirtySaved: Record<string, string[]>
  /** Newest change already fetched from the account, in milliseconds. */
  syncedTo: number
}

const KEY = 'levelup:progress'
const listeners = new Set<() => void>()
const changeListeners = new Set<() => void>()
const empty = (): State => ({ answers: {}, saved: {}, dirty: {}, dirtySaved: {}, syncedTo: 0 })
let state = read()

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (saved && typeof saved.answers === 'object' && saved.answers) {
      for (const set of Object.values<SetAnswers>(saved.answers))
        for (const a of Object.values(set)) {
          a.t ??= 0
          // Saved before results were stored: keep the choice, ask for it to be checked again.
          if (typeof a.r !== 'boolean') Object.assign(a, { c: false, r: false })
        }
      return { ...empty(), ...saved }
    }
  } catch {
    // Nothing saved yet, or storage is blocked. Start fresh.
  }
  return empty()
}

function update(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage is blocked or full. Answers still work until the page is closed.
  }
  listeners.forEach((l) => l())
}

// Keep several open tabs in step, so one does not overwrite the other's answers.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = read()
  listeners.forEach((l) => l())
})

const setKey = (topic: string, level: Level) => `${topic}/${level}`
const NONE: SetAnswers = {}
export const answersIn = (s: State, topic: string, level: Level) => s.answers[setKey(topic, level)] ?? NONE
export function resultsIn(s: State, topic: string, level: Level) {
  // The first sample questions have been replaced, so old answers to them no longer count.
  const checked = Object.entries(answersIn(s, topic, level)).filter(([id, a]) => a.c && !id.startsWith('sample-')).map(([, a]) => a)
  return { checked: checked.length, correct: checked.filter((a) => a.r).length }
}

/** The first result, which is the one that counts on the leaderboard. Answers from before it was recorded use their current result. */
export function firstOf(a?: Answer): First | undefined {
  if (typeof a?.f === 'boolean' && Number.isFinite(a.ft)) return { f: a.f, ft: a.ft! }
  return a?.c ? { f: a.r, ft: a.t } : undefined
}

const DAY = 86_400_000
/** The result to remember once this answer is replaced or cleared. A quick second try, just after reading the solution, is not remembered. */
function previousOf(a?: Answer): { p?: boolean; pt?: number } {
  const kept = typeof a?.p === 'boolean' && Number.isFinite(a.pt) ? { p: a.p, pt: a.pt } : {}
  return a?.c && a.t - (kept.pt ?? firstOf(a)!.ft) >= DAY ? { p: a.r, pt: a.t } : kept
}

export function useProgress() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

/** Writes answers and, for signed-in students, queues them to be saved. */
function change(topic: string, level: Level, changes: SetAnswers) {
  const key = setKey(topic, level)
  const kept = Object.fromEntries(Object.entries(changes).map(([id, a]) => [id, { ...a, ...(firstOf(state.answers[key]?.[id]) ?? firstOf(a)), ...previousOf(state.answers[key]?.[id]) }]))
  const next = { ...state, answers: { ...state.answers, [key]: { ...state.answers[key], ...kept } } }
  // A choice that has not been checked stays on this device, unless it replaces something already queued or saved.
  const ids = Object.keys(changes).filter((id) => {
    const before = state.answers[key]?.[id]
    return changes[id].c || before?.c || before?.s === -1
  })
  if (state.owner && ids.length) next.dirty = { ...state.dirty, [key]: [...new Set([...(state.dirty[key] ?? []), ...ids])] }
  update(next)
  if (next.dirty !== state.dirty || (state.owner && ids.length)) changeListeners.forEach((l) => l())
}

export function setAnswer(topic: string, level: Level, id: string, answer: { s: number; c: boolean; r: boolean } | null) {
  change(topic, level, { [id]: { ...(answer ?? { s: -1, c: false, r: false }), t: Date.now() } })
}

// Cleared answers stay as "-1" markers, so another device does not bring the old ones back.
export function clearAnswers(items: { topic: string; level: Level; id: string }[]) {
  const t = Date.now()
  const sets = new Map<string, { topic: string; level: Level; changes: SetAnswers }>()
  for (const { topic, level, id } of items) {
    const key = setKey(topic, level)
    if (!sets.has(key)) sets.set(key, { topic, level, changes: {} })
    sets.get(key)!.changes[id] = { s: -1, c: false, r: false, t }
  }
  for (const { topic, level, changes } of sets.values()) change(topic, level, changes)
}

const NO_BOOKMARKS: SetBookmarks = {}
export const bookmarksIn = (s: State, topic: string, level: Level) => s.saved[setKey(topic, level)] ?? NO_BOOKMARKS

export function setSaved(topic: string, level: Level, id: string, b: boolean) {
  const key = setKey(topic, level)
  const next = { ...state, saved: { ...state.saved, [key]: { ...state.saved[key], [id]: { b, bt: Date.now() } } } }
  if (state.owner) next.dirtySaved = { ...state.dirtySaved, [key]: [...new Set([...(state.dirtySaved[key] ?? []), id])] }
  update(next)
  if (state.owner) changeListeners.forEach((l) => l())
}

export const placeIn = (s: State) => s.places?.[examId] ?? s.last
export function rememberPlace(topic: string, level: Level, page: number) {
  const l = state.places?.[examId]
  if (l?.topic !== topic || l.level !== level || l.page !== page) update({ ...state, places: { ...state.places, [examId]: { topic, level, page } } })
}

/* Used by account syncing (cloud.ts) */

export const getState = () => state
export const hasUnsaved = () => Object.keys(state.dirty).length > 0 || Object.keys(state.dirtySaved).length > 0

export function onAnswerChange(l: () => void) {
  changeListeners.add(l)
  return () => changeListeners.delete(l)
}

/** Called after sign-in. Guest progress joins the account; another account's progress is dropped. */
export function claim(uid: string) {
  if (state.owner === uid) return
  if (state.owner) return update({ ...empty(), owner: uid })
  const dirty: State['dirty'] = {}
  for (const [key, set] of Object.entries(state.answers)) {
    const ids = Object.keys(set).filter((id) => firstOf(set[id]))
    if (ids.length) dirty[key] = ids
  }
  const dirtySaved = Object.fromEntries(Object.entries(state.saved).map(([key, set]) => [key, Object.keys(set)]))
  update({ ...state, owner: uid, dirty, dirtySaved, syncedTo: 0 })
}

// All exams, because syncing brings everything at once and never fetches it again.
const knownKeys = new Set(allTopics.flatMap((t) => LEVELS.map((l) => setKey(t.id, l))))
const isAnswer = (a: unknown): a is Answer => {
  const x = a as Answer | null
  return !!x && Number.isInteger(x.s) && typeof x.c === 'boolean' && typeof x.r === 'boolean' && Number.isFinite(x.t)
}

const isBookmark = (a: unknown): a is Bookmark => {
  const x = a as Bookmark | null
  return !!x && typeof x.b === 'boolean' && Number.isFinite(x.bt)
}

/** Adds answers and saved questions from the account. For each question the latest change wins, but the earliest first result. */
export function merge(uid: string, sets: Record<string, Record<string, unknown>>, syncedTo: number) {
  if (state.owner !== uid) return
  const answers = { ...state.answers }
  const saved = { ...state.saved }
  const dirty = { ...state.dirty }
  const dirtySaved = { ...state.dirtySaved }
  for (const [key, remote] of Object.entries(sets)) {
    if (!knownKeys.has(key)) continue
    const local = { ...answers[key] }
    const localSaved = { ...saved[key] }
    for (const [id, a] of Object.entries(remote)) {
      if (isBookmark(a) && !(localSaved[id]?.bt >= a.bt)) {
        localSaved[id] = { b: a.b, bt: a.bt }
        if (dirtySaved[key]) dirtySaved[key] = dirtySaved[key].filter((d) => d !== id)
      }
      if (!isAnswer(a)) continue
      const mine = firstOf(local[id])
      const theirs = firstOf(a)
      const first = mine && theirs ? (mine.ft < theirs.ft ? mine : theirs) : (mine ?? theirs)
      // Whichever device has the later one.
      const before = (local[id]?.pt ?? 0) > (a.pt ?? 0) ? local[id] : a
      const previous = typeof before.p === 'boolean' && Number.isFinite(before.pt) ? { p: before.p, pt: before.pt } : {}
      if (!local[id] || local[id].t < a.t) {
        local[id] = { s: a.s, c: a.c, r: a.r, t: a.t }
        if (dirty[key]) dirty[key] = dirty[key].filter((d) => d !== id)
      }
      local[id] = { ...local[id], ...first, ...previous }
      // The account has a later first result, or none, so send it ours.
      if (first && first.ft < (theirs?.ft ?? Infinity)) dirty[key] = [...new Set([...(dirty[key] ?? []), id])]
    }
    answers[key] = local
    saved[key] = localSaved
    if (dirty[key] && !dirty[key].length) delete dirty[key]
    if (dirtySaved[key] && !dirtySaved[key].length) delete dirtySaved[key]
  }
  update({ ...state, answers, saved, dirty, dirtySaved, syncedTo: Math.max(state.syncedTo, syncedTo) })
}

/** Unqueues what was saved, except what changed again in the meantime. */
export function markSaved(uid: string, sent: Record<string, SetAnswers>, sentBookmarks: Record<string, SetBookmarks>) {
  if (state.owner !== uid) return
  const dirty = { ...state.dirty }
  for (const [key, set] of Object.entries(sent)) {
    const left = (dirty[key] ?? []).filter((id) => set[id]?.t !== state.answers[key]?.[id]?.t || set[id]?.ft !== state.answers[key]?.[id]?.ft)
    if (left.length) dirty[key] = left
    else delete dirty[key]
  }
  const dirtySaved = { ...state.dirtySaved }
  for (const [key, set] of Object.entries(sentBookmarks)) {
    const left = (dirtySaved[key] ?? []).filter((id) => set[id]?.bt !== state.saved[key]?.[id]?.bt)
    if (left.length) dirtySaved[key] = left
    else delete dirtySaved[key]
  }
  update({ ...state, dirty, dirtySaved })
}

export const forgetProgress = () => update(empty())
