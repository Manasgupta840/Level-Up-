/* Notes and read marks, one entry per sub-topic. Kept apart from answers, so neither can overwrite the other. */
import { useSyncExternalStore } from 'react'

/** n: note, nt: time of its last change, r: article read, rt: time of that change. Emptied notes stay as '', so another device does not bring them back. */
export type Entry = { n?: string; nt?: number; r?: boolean; rt?: number }
type Part = 'n' | 'r'
type State = {
  /** Keyed by "topic/sub-topic". */
  items: Record<string, Entry>
  /** The signed-in account these belong to. Missing for guests. */
  owner?: string
  /** What still has to be saved to the account. */
  dirty: Record<string, Part[]>
  /** Notes written as a guest that have not met the account's own notes yet. */
  guest: string[]
  /** Newest change already fetched from the account, in milliseconds. */
  syncedTo: number
}

export const NOTE_LIMIT = 10_000
/** A guest's note is joined to the account's, so a joined note may be longer. Matches firestore.rules. */
const JOINED_LIMIT = 2 * NOTE_LIMIT
const KEY = 'levelup:study'
const listeners = new Set<() => void>()
const changeListeners = new Set<() => void>()
const empty = (): State => ({ items: {}, dirty: {}, guest: [], syncedTo: 0 })
let state = read()
let kept = true

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (saved && typeof saved.items === 'object' && saved.items) return { ...empty(), ...saved }
  } catch {
    // Nothing saved yet, or storage is blocked. Start fresh.
  }
  return empty()
}

function update(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    kept = true
  } catch {
    kept = false // The note page warns the student.
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = read()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const studyKey = (topic: string, detail: string) => `${topic}/${detail}`
export const useStudy = () => useSyncExternalStore(subscribe, () => state.items)
/** False when the browser refused to store the latest change. */
export const useKept = () => useSyncExternalStore(subscribe, () => kept)

function change(key: string, part: Part, entry: Entry) {
  const next = { ...state, items: { ...state.items, [key]: { ...state.items[key], ...entry } } }
  if (state.owner) next.dirty = { ...state.dirty, [key]: [...new Set([...(state.dirty[key] ?? []), part])] }
  update(next)
  if (state.owner) changeListeners.forEach((l) => l())
}
export const setNote = (key: string, n: string) => change(key, 'n', { n, nt: Date.now() })
/** Notes being written and not saved yet, by sub-topic. In memory only. */
export const drafts = new Map<string, string>()
export const setRead = (key: string, r: boolean) => change(key, 'r', { r, rt: Date.now() })

/* Used by account syncing (cloud.ts) */

export const getStudy = () => state
export const hasUnsavedStudy = () => Object.keys(state.dirty).length > 0

export function onStudyChange(l: () => void) {
  changeListeners.add(l)
  return () => changeListeners.delete(l)
}

/** Called after sign-in. A guest's notes join the account; another account's are dropped. */
export function claimStudy(uid: string) {
  if (state.owner === uid) return
  if (state.owner) return update({ ...empty(), owner: uid })
  const dirty: State['dirty'] = {}
  for (const [key, e] of Object.entries(state.items)) {
    const parts: Part[] = [...(e.n ? (['n'] as const) : []), ...(e.r ? (['r'] as const) : [])]
    if (parts.length) dirty[key] = parts
  }
  update({ ...state, owner: uid, dirty, guest: Object.keys(dirty).filter((k) => dirty[k].includes('n')), syncedTo: 0 })
}

/** Adds entries from the account. For each part the latest change wins, except that a guest's note never replaces the account's. */
export function mergeStudy(uid: string, remote: Record<string, Entry>, syncedTo: number) {
  if (state.owner !== uid) return
  const items = { ...state.items }
  const dirty = { ...state.dirty }
  const clean = (key: string, part: Part) => {
    const left = (dirty[key] ?? []).filter((p) => p !== part)
    if (left.length) dirty[key] = left
    else delete dirty[key]
  }
  for (const [key, e] of Object.entries(remote)) {
    const local = { ...items[key] }
    if (typeof e.n === 'string' && Number.isFinite(e.nt)) {
      if (state.guest.includes(key) && e.n && local.n && !local.n.includes(e.n)) {
        if (e.n.includes(local.n)) {
          Object.assign(local, { n: e.n, nt: e.nt })
          clean(key, 'n')
        } else Object.assign(local, { n: `${e.n}\n\n${local.n}`.slice(0, JOINED_LIMIT), nt: Date.now() })
      } else if (e.nt! > (local.nt ?? 0) && !state.guest.includes(key)) {
        Object.assign(local, { n: e.n, nt: e.nt })
        clean(key, 'n')
      }
    }
    if (typeof e.r === 'boolean' && e.rt! > (local.rt ?? 0)) {
      Object.assign(local, { r: e.r, rt: e.rt })
      clean(key, 'r')
    }
    items[key] = local
  }
  update({ ...state, items, dirty, guest: [], syncedTo: Math.max(state.syncedTo, syncedTo) })
}

/** Unqueues what was saved, except what changed again in the meantime. */
export function markStudySaved(uid: string, sent: Record<string, Entry>) {
  if (state.owner !== uid) return
  const dirty = { ...state.dirty }
  for (const [key, e] of Object.entries(sent)) {
    const now = state.items[key]
    const left = (dirty[key] ?? []).filter((p) => (p === 'n' ? e.nt !== now?.nt : e.rt !== now?.rt))
    if (left.length) dirty[key] = left
    else delete dirty[key]
  }
  update({ ...state, dirty })
}

export const forgetStudy = () => {
  drafts.clear()
  update(empty())
}
