/* Talks to Firebase. Loaded only when a student signs in or is already signed in,
   so guests never download it. */
import { deleteApp, initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider, connectAuthEmulator, deleteUser, getAuth, onAuthStateChanged,
  reauthenticateWithPopup, signInWithPopup, signOut as authSignOut, type User,
} from 'firebase/auth'
import {
  FieldPath, Timestamp, collection, connectFirestoreEmulator, deleteDoc, deleteField, doc, getDoc, getDocs, getFirestore, increment, query,
  serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore/lite'
import { claimBoard, forgetBoard, getBoard, nameProblem, scoreOf, setMembership, signatureOf, tidyName, type Entries } from './board'
import { forgetChat } from './chat'
import { examId, exams } from './data'
import { firebaseConfig, useEmulator } from './firebaseConfig'
import { claimMocks, forgetMocks } from './mocks'
import { claim, forgetProgress, getState, hasUnsaved, markSaved, merge, onAnswerChange, type SetAnswers, type SetBookmarks } from './store'
import { claimStudy, forgetStudy, getStudy, hasUnsavedStudy, markStudySaved, mergeStudy, onStudyChange, type Entry } from './study'
import { PARTS, claimTime, flushTimer, forgetTime, getTime, markTimeSent, mergeTime, onGoalChange, unsentSeconds } from './time'

if (!firebaseConfig) throw new Error('Firebase is not set up')
export const app = initializeApp(firebaseConfig)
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
const timeOf = (uid: string) => doc(db, 'users', uid, 'time', 'total')
const docId = (key: string) => key.replace('/', '__')
const keyOf = (id: string) => id.replace('__', '/')

let report: (s: SyncStatus) => void = () => {}
let timer: ReturnType<typeof setTimeout> | undefined
let queue: Promise<void> = Promise.resolve()
let retryDelay = 3000
/** The account whose answers have arrived on this device. Before that, a score counted here could be too low. */
let pulled = ''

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
  pulled = uid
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

/* Study time and the daily goal: one document per student. */

const TIME_GAP = 120 // Seconds of new study time worth a save while practising.
const TIME_LEAVING = 30 // And when the student leaves the page.

/** Fetches and sends study time. A problem here never affects saving answers. */
async function syncTime(uid: string, withPull: boolean, least: number) {
  // One tab at a time, because sending the same seconds twice would count them twice.
  const alone = (run: () => Promise<void>) => (navigator.locks ? navigator.locks.request('levelup:time', run) : run())
  try {
    await alone(async () => {
      if (auth.currentUser?.uid !== uid) return
      if (withPull) mergeTime(uid, (await getDoc(timeOf(uid))).data() ?? {})
      const { owner, pending, goal, goalAt, goalDirty } = getTime()
      if (owner !== uid || !(goalDirty || (unsentSeconds() > 0 && unsentSeconds() >= least))) return
      const added = PARTS.filter((part) => Object.keys(pending[part]).length).map((part) => [part, Object.fromEntries(Object.entries(pending[part]).map(([k, n]) => [k, increment(n)]))])
      await setDoc(timeOf(uid), { ...Object.fromEntries(added), ...(goalDirty && { goal, goalAt }), updatedAt: serverTimestamp() }, { merge: true })
      markTimeSent(uid, pending, goalAt)
    })
  } catch (e) {
    console.warn('Study time was not saved to the account.', e)
  }
}

/* The leaderboard: one shared document per exam, so opening it costs one read however many students joined. */

const BOARD_GAP = 2 * 60_000 // A score is sent at most this often while practising.
const LEAVING_GAP = 60_000 // And this often when the student leaves the page.
const boardOf = (exam: string) => doc(db, 'leaderboards', exam)
const board = boardOf(examId)
let boardTimer: ReturnType<typeof setTimeout> | undefined
const codeOf = (e: unknown) => (e as { code?: string })?.code

export async function loadBoard(): Promise<Entries> {
  const uid = auth.currentUser?.uid
  if (!uid) return {}
  const entries: Entries = (await getDoc(board)).data()?.entries ?? {}
  if (auth.currentUser?.uid !== uid) return {}
  setMembership(uid, entries[uid]?.n ?? null)
  return entries
}

/** Sends a joined student's score. A problem here never affects saving answers. */
async function pushScore(uid: string, gap: number, look = false) {
  clearTimeout(boardTimer)
  try {
    if (pulled !== uid) return
    if (look && getBoard().name === undefined) await loadBoard()
    const { name, sent, sentAt } = getBoard()
    const score = scoreOf(getState())
    if (!name || sent === signatureOf(score)) return
    const wait = sentAt + gap - Date.now()
    if (wait > 0) {
      boardTimer = setTimeout(() => void (queue = queue.then(() => pushScore(uid, 0))), wait)
      return
    }
    if (auth.currentUser?.uid !== uid) return
    // The name is not sent. If the student left on another device, the rules refuse a score without a name, so they are not added again.
    const at = (field: string) => new FieldPath('entries', uid, field)
    await updateDoc(board, at('s'), score.s, at('c'), score.c, at('d'), score.d)
    setMembership(uid, name, score)
  } catch (e) {
    if (codeOf(e) === 'permission-denied' || codeOf(e) === 'not-found') setMembership(uid, undefined)
    console.warn('The leaderboard score was not updated.', e)
  }
}

/** Joins, or changes the name. Returns a message when the name cannot be used. */
export async function joinBoard(input: string): Promise<string> {
  const uid = auth.currentUser?.uid
  const name = tidyName(input)
  const problem = nameProblem(name)
  if (!uid || problem) return problem
  if (pulled !== uid && !(await sync(true))) throw new Error('Progress is not loaded')
  await queue
  const entries = await loadBoard()
  const same = (a: string) => a.toLocaleLowerCase() === name.toLocaleLowerCase()
  if (Object.entries(entries).some(([id, e]) => id !== uid && same(String(e.n)))) return 'Another student uses this name. Choose a different one.'
  const score = scoreOf(getState())
  await setDoc(board, { entries: { [uid]: { n: name, ...score } } }, { merge: true })
  setMembership(uid, name, score)
  return ''
}

/** Used when an account is deleted, for every exam. */
async function removeEntry(exam: string, uid: string) {
  try {
    await updateDoc(boardOf(exam), new FieldPath('entries', uid), deleteField())
  } catch (e) {
    // Refused only while the board or its rules do not exist, and then there is no entry to remove.
    if (codeOf(e) !== 'permission-denied' && codeOf(e) !== 'not-found') throw e
  }
}

export async function leaveBoard() {
  const uid = auth.currentUser?.uid
  if (!uid) return
  clearTimeout(boardTimer)
  await queue
  try {
    await updateDoc(board, new FieldPath('entries', uid), deleteField())
  } catch (e) {
    if (codeOf(e) !== 'not-found') throw e
  }
  setMembership(uid, null)
}

const anyUnsaved = () => hasUnsaved() || hasUnsavedStudy()

/** Runs one sync at a time. Resolves to false when it did not reach the server. */
function sync(withPull: boolean, gap = BOARD_GAP): Promise<boolean> {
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
      await pushScore(uid, gap, withPull)
      await syncTime(uid, withPull, gap === BOARD_GAP ? TIME_GAP : TIME_LEAVING)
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
        claimBoard(user.uid)
        claimTime(user.uid)
      }
      listener.user(user)
      if (user) pullNow()
    }),
    onAnswerChange(saveSoon),
    onStudyChange(saveSoon),
    onGoalChange(saveSoon),
  ]
  const visibility = () => {
    if (document.visibilityState === 'hidden') {
      flushTimer()
      const { name, sent } = getBoard()
      if (anyUnsaved() || (auth.currentUser && unsentSeconds() >= TIME_LEAVING) || (name && auth.currentUser && sent !== signatureOf(scoreOf(getState())))) void sync(false, LEAVING_GAP)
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
  const uid = auth.currentUser?.uid
  await queue
  if (uid && !force) {
    await pushScore(uid, 0)
    flushTimer()
    await syncTime(uid, false, 1)
  }
  clearTimeout(boardTimer)
  await authSignOut(auth)
  // The next person on this device must not inherit this progress.
  forgetProgress()
  forgetStudy()
  forgetBoard()
  forgetTime()
  forgetChat()
  pulled = ''
  return true
}

export async function deleteAccount() {
  const user = auth.currentUser
  if (!user) return
  // Google asks for a recent sign-in before deleting. Do that first, so nothing is half deleted.
  await reauthenticateWithPopup(user, google)
  clearTimeout(timer)
  await queue
  clearTimeout(boardTimer)
  for (const e of exams) await removeEntry(e.examId, user.uid)
  try {
    await deleteDoc(timeOf(user.uid))
  } catch (e) {
    // The same, while the project has no rules for study time.
    if (codeOf(e) !== 'permission-denied') throw e
  }
  const snaps = await Promise.all([getDocs(progressOf(user.uid)), getDocs(notesOf(user.uid))])
  const batch = writeBatch(db)
  for (const snap of snaps) snap.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  await deleteUser(user)
  forgetMocks(user.uid)
  forgetProgress()
  forgetStudy()
  forgetBoard()
  forgetTime()
  forgetChat()
  pulled = ''
}
