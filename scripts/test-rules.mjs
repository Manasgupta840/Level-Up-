// Tests firestore.rules on a temporary database. Needs a running Firestore emulator. See docs/firebase-setup.md.
import { initializeApp } from 'firebase/app'
import { connectFirestoreEmulator, deleteDoc, deleteField, doc, FieldPath, getDoc, getFirestore, increment, serverTimestamp, setDoc, setLogLevel, updateDoc } from 'firebase/firestore/lite'

setLogLevel('silent') // Refusals are expected here.
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080').split(':')
const as = (uid) => {
  const db = getFirestore(initializeApp({ projectId: 'demo-level-up', apiKey: 'demo' }, uid ?? 'guest'))
  connectFirestoreEmulator(db, host, Number(port), uid ? { mockUserToken: { sub: uid } } : {})
  return db
}
const asha = as('asha')
const ravi = as('ravi')
const guest = as()

let failed = 0
let count = 0
async function expect(allowed, what, run) {
  count++
  let result = 'allowed'
  try {
    await run()
  } catch (e) {
    // Anything else, such as no connection, must not pass as a refusal.
    result = e.code === 'permission-denied' ? 'refused' : `error: ${e.message}`
  }
  const wanted = allowed ? 'allowed' : 'refused'
  if (result !== wanted) failed++
  console.log(`${result === wanted ? 'ok  ' : 'FAIL'} ${what}: ${result}`)
}
const yes = (what, run) => expect(true, what, run)
const no = (what, run) => expect(false, what, run)
const at = () => ({ updatedAt: serverTimestamp() })
const merge = { merge: true }

const own = (db, ...path) => doc(db, 'users', 'asha', ...path)
const answers = { q1: { s: 1, c: true, r: true, t: 1, f: true, ft: 1 } }
const parts = [
  ['answers', ['progress', 'algorithms__easy'], { answers }],
  ['notes', ['notes', 'algorithms__hashing'], { n: 'Remember this', nt: 1, r: true, rt: 1 }],
  ['study time', ['time', 'total'], { read: { 'algorithms/hashing': 30 }, readDays: { 20815: 30 }, goal: 20, goalAt: 1 }],
]
for (const [name, path, data] of parts) {
  await yes(`${name}: save own`, () => setDoc(own(asha, ...path), { ...data, ...at() }, merge))
  await yes(`${name}: read own`, () => getDoc(own(asha, ...path)))
  for (const [who, db] of [['another student', ravi], ['a guest', guest]]) {
    await no(`${name}: ${who} reads`, () => getDoc(own(db, ...path)))
    await no(`${name}: ${who} writes`, () => setDoc(own(db, ...path), { ...data, ...at() }, merge))
    await no(`${name}: ${who} deletes`, () => deleteDoc(own(db, ...path)))
  }
  await no(`${name}: unknown field`, () => setDoc(own(asha, ...path), { extra: 1, ...at() }, merge))
  await no(`${name}: made-up save time`, () => setDoc(own(asha, ...path), { ...data, updatedAt: new Date(0) }, merge))
}
await no('answers: unknown level', () => setDoc(own(asha, 'progress', 'algorithms__extreme'), { answers, ...at() }))
await no('notes: too long', () => setDoc(own(asha, 'notes', 'algorithms__hashing'), { n: 'x'.repeat(20001), nt: 2, ...at() }, merge))
await yes('study time: add seconds', () => setDoc(own(asha, 'time', 'total'), { read: { 'algorithms/hashing': increment(12) }, ...at() }, merge))
await no('study time: goal not offered', () => setDoc(own(asha, 'time', 'total'), { goal: 7, goalAt: 2, ...at() }, merge))
await no('study time: not a list of times', () => setDoc(own(asha, 'time', 'total'), { read: 5, ...at() }, merge))
for (const [name, path] of parts) await yes(`${name}: delete own`, () => deleteDoc(own(asha, ...path)))
await yes('study time: another exam', () => setDoc(own(asha, 'time', 'total'), { readDays: { 'ib-acio/20815': 30 }, ...at() }, merge))
await yes('study time: delete it', () => deleteDoc(own(asha, 'time', 'total')))
await no('any other data', () => setDoc(doc(asha, 'other', 'thing'), { a: 1 }))

const board = (db) => doc(db, 'leaderboards', 'sebi-grade-a')
const entry = (n) => ({ n, s: 10, c: 6, d: '20815:10:6,' })
await yes('leaderboard: join', () => setDoc(board(asha), { entries: { asha: entry('Asha') } }, merge))
await yes('leaderboard: another student joins', () => setDoc(board(ravi), { entries: { ravi: entry('Ravi') } }, merge))
await yes('leaderboard: signed-in student reads', () => getDoc(board(ravi)))
await no('leaderboard: guest reads', () => getDoc(board(guest)))
await no('leaderboard: change another entry', () => updateDoc(board(ravi), new FieldPath('entries', 'asha', 's'), 11))
await no('leaderboard: more correct than solved', () => updateDoc(board(asha), new FieldPath('entries', 'asha', 'c'), 11))
await yes('leaderboard: join another exam', () => setDoc(doc(asha, 'leaderboards', 'ib-acio'), { entries: { asha: entry('Asha') } }, merge))
await no('leaderboard: unknown exam', () => setDoc(doc(asha, 'leaderboards', 'other'), { entries: { asha: entry('Asha') } }))
await yes('leaderboard: leave', () => updateDoc(board(asha), new FieldPath('entries', 'asha'), deleteField()))

console.log(failed ? `\n${failed} of ${count} checks failed.` : `\nAll ${count} checks passed.`)
process.exit(failed ? 1 : 0)
