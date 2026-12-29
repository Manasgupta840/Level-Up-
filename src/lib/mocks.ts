/* Mock papers. They stay in this browser and are kept apart from topic practice. */
import { useSyncExternalStore } from 'react'
import { LEVELS, countOf, examId, exams, loadQuestions, mock as pattern, topicCount, topics, type Level, type Question } from './data'
import { buildPaper, shareOut, type Bank } from './paper'
import { getState, useProgress } from './store'

/** key: right option, s: selected option, m: marked for review, v: visited */
export type Item = { id: string; topic: string; level: Level; key: number; s?: number; m?: boolean; v?: boolean }
export type Mock = {
  id: string
  started: number
  ends: number
  submitted?: number
  /** Kept with the paper, so old scores stay the same if the pattern changes. */
  marks: number
  penalty: number
  cutoff: number
  items: Item[]
  /** The only topic in the paper. Missing for full papers. */
  topic?: string
  /** The account it belongs to. Missing for guests. */
  owner?: string
  /** Missing in papers from before there were several exams. */
  exam?: string
}
const isThisExam = (m: Mock) => (m.exam ?? exams[0].examId) === examId

const KEY = 'levelup:mocks'
/** Full papers and topic papers are kept separately, so short ones never push out full ones. */
export const KEEP = 30
const listeners = new Set<() => void>()
let mocks = read()

function read(): Mock[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (Array.isArray(saved)) return saved.filter((m) => m && typeof m.id === 'string' && Array.isArray(m.items))
  } catch {
    // Nothing saved yet, or storage is blocked.
  }
  return []
}

function update(next: Mock[]) {
  mocks = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage is blocked or full. The paper still works until the page is closed.
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  mocks = read()
  listeners.forEach((l) => l())
})

/** This student's papers for this exam, newest first. */
export function useMocks() {
  const { owner } = useProgress()
  const all = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => mocks,
  )
  return all.filter((m) => m.owner === owner && isThisExam(m))
}

/** A paper ends when it is submitted or its time runs out, even if the site was closed. */
export const isOver = (m: Mock) => m.submitted !== undefined || Date.now() >= m.ends
export const timeUsed = (m: Mock) => Math.min(m.submitted ?? m.ends, m.ends) - m.started

export function scoreOf(m: Mock, items = m.items) {
  const answered = items.filter((i) => i.s !== undefined)
  const correct = answered.filter((i) => i.s === i.key).length
  const wrong = answered.length - correct
  return { correct, wrong, blank: items.length - answered.length, score: correct * m.marks - wrong * m.marks * m.penalty, max: items.length * m.marks }
}

// A topic with only a few questions would repeat them in every paper, so it waits until it has more.
const ready = topics.filter((t) => topicCount(t.id) >= pattern.minimumBank)
const shares = shareOut(pattern.questions, ready.map((t) => ({ id: t.id, weightage: t.weightage, available: topicCount(t.id) })))
export const included = ready.map((topic) => ({ topic, questions: shares[topic.id] }))
export const waiting = topics.filter((t) => !ready.includes(t))
/** Topics with enough questions for a paper of their own. */
export const topicPapers = ready
export const paperSize = included.reduce((n, t) => n + t.questions, 0)

const place = (topic: string) => topics.findIndex((t) => t.id === topic)

/** A full paper, or a shorter one on a single topic. */
export async function createMock(topic?: string): Promise<Mock> {
  const plan = topic ? pattern.topic : pattern
  const keys = new Map<string, number>()
  const banks: Bank[] = await Promise.all(
    ready.filter((t) => !topic || t.id === topic).map(async (t) => {
      const lists = await Promise.all(LEVELS.map((l) => (countOf(t.id, l) ? loadQuestions(t.id, l) : [])))
      lists.flat().forEach((q) => keys.set(q.id, q.answer))
      return { id: t.id, weightage: t.weightage, questions: Object.fromEntries(LEVELS.map((l, i) => [l, lists[i]])) as Record<Level, Question[]> }
    }),
  )
  const { owner } = getState()
  const used = new Map<string, number>()
  for (const m of mocks) if (m.owner === owner) for (const i of m.items) used.set(i.id, (used.get(i.id) ?? 0) + 1)

  const picked = buildPaper(plan.questions, plan.mix, banks, used)
  if (pattern.sections) picked.sort((a, b) => place(a.topic) - place(b.topic))
  const started = Date.now()
  const mock: Mock = {
    id: started.toString(36),
    started,
    ends: started + plan.minutes * 60_000,
    marks: pattern.marks,
    penalty: pattern.penalty,
    cutoff: pattern.cutoff,
    items: picked.map((q) => ({ ...q, key: keys.get(q.id)! })),
    ...(topic && { topic }),
    ...(owner && { owner }),
    exam: examId,
  }
  const isMine = (m: Mock) => m.owner === owner && isThisExam(m)
  // Only one paper runs at a time in each exam, so an unfinished one is submitted as it stands.
  const others = mocks.map((m) => (isMine(m) && !isOver(m) ? { ...m, submitted: started } : m))
  const mine = [mock, ...others.filter((m) => isMine(m) && !m.topic === !topic).slice(0, KEEP - 1), ...others.filter((m) => isMine(m) && !m.topic !== !topic)].sort((a, b) => b.started - a.started)
  update([...mine, ...others.filter((m) => !isMine(m))])
  return mock
}

export function changeItem(id: string, index: number, change: Partial<Item>) {
  update(mocks.map((m) => (m.id === id && !isOver(m) ? { ...m, items: m.items.map((item, i) => (i === index ? { ...item, ...change } : item)) } : m)))
}

export function submitMock(id: string) {
  update(mocks.map((m) => (m.id === id && !isOver(m) ? { ...m, submitted: Date.now() } : m)))
}

/* Used by accounts (cloud.ts) */

/** Papers taken as a guest join the account, so the next person on this device does not see them. */
export function claimMocks(owner: string) {
  if (mocks.some((m) => !m.owner)) update(mocks.map((m) => (m.owner ? m : { ...m, owner })))
}
export const forgetMocks = (owner: string) => update(mocks.filter((m) => m.owner !== owner))
