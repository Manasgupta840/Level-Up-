import { useSyncExternalStore } from 'react'
import { LEVELS, topics, type Level } from './data'

/** s: selected option (-1 when cleared), c: checked, r: was right, t: time of the last change */
export type Answer = { s: number; c: boolean; r: boolean; t: number }
export type SetAnswers = Record<string, Answer>
export type State = {
  /** Keyed by "topic/level", then by question id. */
  answers: Record<string, SetAnswers>
  last?: { topic: string; level: Level; page: number }
  /** The signed-in account this progress belongs to. Missing for guests. */
  owner?: string
  /** Question ids that still have to be saved to the account. */
  dirty: Record<string, string[]>
  /** Newest change already fetched from the account, in milliseconds. */
  syncedTo: number
}

const KEY = 'levelup:progress'
const listeners = new Set<() => void>()
const changeListeners = new Set<() => void>()
const empty = (): State => ({ answers: {}, dirty: {}, syncedTo: 0 })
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
  const checked = Object.values(answersIn(s, topic, level)).filter((a) => a.c)
  return { checked: checked.length, correct: checked.filter((a) => a.r).length }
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
  const next = { ...state, answers: { ...state.answers, [key]: { ...state.answers[key], ...changes } } }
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
export function clearSet(topic: string, level: Level) {
  const t = Date.now()
  change(topic, level, Object.fromEntries(Object.keys(answersIn(state, topic, level)).map((id) => [id, { s: -1, c: false, r: false, t }])))
}

export function rememberPlace(topic: string, level: Level, page: number) {
  const l = state.last
  if (l?.topic !== topic || l.level !== level || l.page !== page) update({ ...state, last: { topic, level, page } })
}

/* Used by account syncing (cloud.ts) */

export const getState = () => state
export const hasUnsaved = () => Object.keys(state.dirty).length > 0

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
    const ids = Object.keys(set).filter((id) => set[id].c)
    if (ids.length) dirty[key] = ids
  }
  update({ ...state, owner: uid, dirty, syncedTo: 0 })
}

const knownKeys = new Set(topics.flatMap((t) => LEVELS.map((l) => setKey(t.id, l))))
const isAnswer = (a: unknown): a is Answer => {
  const x = a as Answer | null
  return !!x && Number.isInteger(x.s) && typeof x.c === 'boolean' && typeof x.r === 'boolean' && Number.isFinite(x.t)
}

/** Adds answers from the account. For each question the latest change wins. */
export function merge(uid: string, sets: Record<string, Record<string, unknown>>, syncedTo: number) {
  if (state.owner !== uid) return
  const answers = { ...state.answers }
  const dirty = { ...state.dirty }
  for (const [key, remote] of Object.entries(sets)) {
    if (!knownKeys.has(key)) continue
    const local = { ...answers[key] }
    for (const [id, a] of Object.entries(remote)) {
      if (!isAnswer(a) || (local[id] && local[id].t >= a.t)) continue
      local[id] = a
      if (dirty[key]) dirty[key] = dirty[key].filter((d) => d !== id)
    }
    answers[key] = local
    if (dirty[key] && !dirty[key].length) delete dirty[key]
  }
  update({ ...state, answers, dirty, syncedTo: Math.max(state.syncedTo, syncedTo) })
}

/** Unqueues what was saved, except answers that changed again in the meantime. */
export function markSaved(uid: string, sent: Record<string, SetAnswers>) {
  if (state.owner !== uid) return
  const dirty = { ...state.dirty }
  for (const [key, set] of Object.entries(sent)) {
    const left = (dirty[key] ?? []).filter((id) => set[id]?.t !== state.answers[key]?.[id]?.t)
    if (left.length) dirty[key] = left
    else delete dirty[key]
  }
  update({ ...state, dirty })
}

export const forgetProgress = () => update(empty())
