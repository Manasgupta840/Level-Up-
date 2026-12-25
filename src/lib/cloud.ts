/* Talks to Firebase. Loaded only when a student signs in or is already signed in,
   so guests never download it. */
import { deleteApp, initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider, connectAuthEmulator, deleteUser, getAuth, onAuthStateChanged,
  reauthenticateWithPopup, signInWithPopup, signOut as authSignOut, type User,
} from 'firebase/auth'
import {
  Timestamp, collection, connectFirestoreEmulator, doc, getDocs, getFirestore, query,
  serverTimestamp, where, writeBatch,
} from 'firebase/firestore/lite'
import { firebaseConfig, useEmulator } from './firebaseConfig'
import { claimMocks, forgetMocks } from './mocks'
import { claim, forgetProgress, getState, hasUnsaved, markSaved, merge, onAnswerChange, type SetAnswers, type SetBookmarks } from './store'
import { claimStudy, forgetStudy, getStudy, hasUnsavedStudy, markStudySaved, mergeStudy, onStudyChange, type Entry } from './study'

if (!firebaseConfig) throw new Error('Firebase is not set up')
const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
const db = getFirestore(app)
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
if (import.meta.hot) import.meta.hot.dispose(() => deleteApp(app))

export type SyncStatus = 'saving' | 'saved' | 'failed'
type Listener = { user: (u: User | null) => void; sync: (s: SyncStatus) => void }

const SAVE_DELAY = 4000 // Groups quick answers into one save.
const OVERLAP = 60_000 // Re-reads the last minute, in case two devices saved together.

const progressOf = (uid: string) => collection(db, 'users', uid, 'progress')
const notesOf = (uid: string) => collection(db, 'users', uid, 'notes')
const docId = (key: string) => key.replace('/', '__')
const keyOf = (id: string) => id.replace('__', '/')

let report: (s: SyncStatus) => void = () => {}
let timer: ReturnType<typeof setTimeout> | undefined
let queue: Promise<void> = Promise.resolve()
let retryDelay = 3000

/** Fetches only what changed since last time, which keeps free-plan usage low. */
async function pull(uid: string) {
  const { syncedTo } = getState()
  const col = progressOf(uid)
  const snap = await getDocs(syncedTo ? query(col, where('updatedAt', '>', Timestamp.fromMillis(syncedTo - OVERLAP))) : col)
  let newest = syncedTo
  const sets: Record<string, Record<string, unknown>> = {}
  snap.forEach((d) => {
    const data = d.data()
    sets[keyOf(d.id)] = data.answers ?? {}
    if (data.updatedAt instanceof Timestamp) newest = Math.max(newest, data.updatedAt.toMillis())
  })
  merge(uid, sets, newest)
}

/** Sends only the changed answers, so devices do not overwrite each other's work. */
async function push(uid: string) {
  const { dirty, dirtySaved, answers, saved, owner } = getState()
  if (owner !== uid || !hasUnsaved()) return
  const sent: Record<string, SetAnswers> = {}
  const sentBookmarks: Record<string, SetBookmarks> = {}
  const batch = writeBatch(db)
  for (const key of new Set([...Object.keys(dirty), ...Object.keys(dirtySaved)])) {
    sent[key] = Object.fromEntries((dirty[key] ?? []).filter((id) => answers[key]?.[id]).map((id) => [id, answers[key][id]]))
    sentBookmarks[key] = Object.fromEntries((dirtySaved[key] ?? []).filter((id) => saved[key]?.[id]).map((id) => [id, saved[key][id]]))
    // Merging works field by field, so a saved mark leaves the answer beside it alone, and the other way round.
    const entries: Record<string, object> = { ...sent[key] }
    for (const [id, mark] of Object.entries(sentBookmarks[key])) entries[id] = { ...entries[id], ...mark }
    if (!Object.keys(entries).length) continue // An empty map would replace everything saved before.
    batch.set(doc(progressOf(uid), docId(key)), { answers: entries, updatedAt: serverTimestamp() }, { merge: true })
  }
  await batch.commit()
  markSaved(uid, sent, sentBookmarks)
}

/** Notes and read marks, one small document per sub-topic. */
async function pullStudy(uid: string) {
  const { syncedTo } = getStudy()
  const col = notesOf(uid)
  const snap = await getDocs(syncedTo ? query(col, where('updatedAt', '>', Timestamp.fromMillis(syncedTo - OVERLAP))) : col)
  let newest = syncedTo
  const entries: Record<string, Entry> = {}
  snap.forEach((d) => {
    const { updatedAt, ...entry } = d.data()
    entries[keyOf(d.id)] = entry
    if (updatedAt instanceof Timestamp) newest = Math.max(newest, updatedAt.toMillis())
  })
  mergeStudy(uid, entries, newest)
}

async function pushStudy(uid: string) {
  const { dirty, items, owner } = getStudy()
  if (owner !== uid || !hasUnsavedStudy()) return
  const sent: Record<string, Entry> = {}
  const batch = writeBatch(db)
  for (const [key, parts] of Object.entries(dirty)) {
    const { n, nt, r, rt } = items[key]
    // Only the changed part is sent, so marking an article as read cannot bring back an old note.
    sent[key] = { ...(parts.includes('n') && { n, nt }), ...(parts.includes('r') && { r, rt }) }
    batch.set(doc(notesOf(uid), docId(key)), { ...sent[key], updatedAt: serverTimestamp() }, { merge: true })
  }
  await batch.commit()
  markStudySaved(uid, sent)
}

const anyUnsaved = () => hasUnsaved() || hasUnsavedStudy()

/** Runs one sync at a time. Resolves to false when it did not reach the server. */
function sync(withPull: boolean): Promise<boolean> {
  clearTimeout(timer)
  const run = queue.then(async () => {
    const uid = auth.currentUser?.uid
    if (!uid || getState().owner !== uid) return true
    report('saving')
    try {
      if (withPull) await pull(uid)
      await push(uid)
      // Notes go after the answers, so a problem with a note never holds answers back.
      // Notes written as a guest must meet the account's notes before they are sent.
      if (withPull || getStudy().guest.length) await pullStudy(uid)
      await pushStudy(uid)
      report(anyUnsaved() ? 'saving' : 'saved')
      retryDelay = 3000
      return true
    } catch (e) {
      console.warn('Progress could not be saved to the account. It will be retried.', e)
      report('failed')
      // Keep trying, more and more slowly, up to once a minute.
      clearTimeout(timer)
      timer = setTimeout(() => void sync(true), retryDelay)
      retryDelay = Math.min(retryDelay * 2, 60_000)
      return false
    }
  })
  queue = run.then(() => {})
  return run
}

export function start(listener: Listener) {
  report = listener.sync
  let lastPull = 0
  const pullNow = () => {
    lastPull = Date.now()
    void sync(true)
  }
  const saveSoon = () => {
    clearTimeout(timer)
    if (!auth.currentUser) return
    report('saving')
    timer = setTimeout(() => void sync(false), SAVE_DELAY)
  }
  const stops = [
    onAuthStateChanged(auth, (user) => {
      if (user) {
        claim(user.uid)
        claimMocks(user.uid)
        claimStudy(user.uid)
      }
      listener.user(user)
      if (user) pullNow()
    }),
    onAnswerChange(saveSoon),
    onStudyChange(saveSoon),
  ]
  const visibility = () => {
    if (document.visibilityState === 'hidden') {
      if (anyUnsaved()) void sync(false)
    } else if (Date.now() - lastPull > 5 * 60_000) pullNow()
  }
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('online', pullNow)
  return () => {
    stops.forEach((s) => s())
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('online', pullNow)
  }
}

const google = new GoogleAuthProvider()
google.setCustomParameters({ prompt: 'select_account' })

export const signIn = () => signInWithPopup(auth, google)
export const retry = () => sync(true)

/** Returns false, and stays signed in, when some answers or notes are not saved yet. */
export async function signOut(force = false) {
  if (!force && anyUnsaved() && (!(await sync(false)) || anyUnsaved())) return false
  await authSignOut(auth)
  // The next person on this device must not inherit this progress.
  forgetProgress()
  forgetStudy()
  return true
}

export async function deleteAccount() {
  const user = auth.currentUser
  if (!user) return
  // Google asks for a recent sign-in before deleting. Do that first, so nothing is half deleted.
  await reauthenticateWithPopup(user, google)
  clearTimeout(timer)
  await queue
  const snaps = await Promise.all([getDocs(progressOf(user.uid)), getDocs(notesOf(user.uid))])
  const batch = writeBatch(db)
  for (const snap of snaps) snap.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  await deleteUser(user)
  forgetMocks(user.uid)
  forgetProgress()
  forgetStudy()
}
