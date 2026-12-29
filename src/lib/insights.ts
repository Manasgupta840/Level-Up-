/* Gathers everything known about the student and analyses it. Used by the Analytics and Home pages. */
import { useEffect, useMemo, useState } from 'react'
import { analyse, evidenceFrom, type Result } from './analytics'
import { dayOf } from './board'
import { LEVELS, minutesOf, mock as pattern, options, questionIds, topics, type Detail, type Level, type Topic } from './data'
import { included, isOver, useMocks, type Mock } from './mocks'
import { answersIn, firstOf, useProgress, type State } from './store'
import { studyKey, useStudy } from './study'

const place = new Map<string, { topic: string; detail: string; level: Level }>()
/** Topic and sub-topic by "topic/sub-topic". */
export const names = new Map<string, { topic: Topic; detail: Detail }>()
for (const topic of topics)
  for (const detail of topic.details) {
    names.set(studyKey(topic.id, detail.id), { topic, detail })
    const ids = questionIds(topic.id, detail.id)
    for (const level of LEVELS) for (const id of ids[level]) place.set(id, { topic: topic.id, detail: detail.id, level })
  }

/** Every known result of every question, from practice and finished mock papers. Removed questions are left out. */
function resultsOf(progress: State, mocks: Mock[], now: number) {
  const results: Result[] = []
  const add = (id: string, ok: boolean, t: number) => {
    const at = place.get(id)
    if (at) results.push({ id, ...at, ok, t: Math.min(t, now) }) // A clock that was ahead must not hide answers.
  }
  for (const t of topics)
    for (const l of LEVELS)
      for (const [id, a] of Object.entries(answersIn(progress, t.id, l))) {
        const first = firstOf(a)
        if (first) add(id, first.f, first.ft)
        if (typeof a.p === 'boolean' && a.pt) add(id, a.p, a.pt)
        if (a.c && a.t !== first?.ft) add(id, a.r, a.t)
      }
  const practised = results.length
  for (const m of mocks) for (const i of m.items) if (i.s !== undefined) add(i.id, i.s === i.key, Math.min(m.submitted ?? m.ends, m.ends))
  return { all: results, practice: results.slice(0, practised) }
}

/** The current time, renewed when the student comes back to the page. */
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const renew = () => document.visibilityState === 'visible' && setNow(Date.now())
    document.addEventListener('visibilitychange', renew)
    return () => document.removeEventListener('visibilitychange', renew)
  }, [])
  return now
}

export function useInsights() {
  const progress = useProgress()
  const papers = useMocks()
  const study = useStudy()
  const now = useNow()
  const mocks = papers.filter(isOver)
  const finished = mocks.map((m) => m.id).join()
  const insights = useMemo(() => {
    const results = resultsOf(progress, mocks, now)
    const evidence = evidenceFrom(results.all)
    const input = {
      topics: topics.map((t) => ({
        id: t.id,
        questions: included.find((i) => i.topic.id === t.id)?.questions ?? 0,
        details: t.details.map((d) => ({ id: d.id, read: study[studyKey(t.id, d.id)]?.r ?? false, ready: !!minutesOf(t.id, d.id) })),
      })),
      mix: pattern.mix,
      marks: pattern.marks,
      penalty: pattern.penalty,
      options,
      needed: pattern.questions * pattern.marks * pattern.cutoff,
      now,
      dayOf,
    }
    return { evidence, practice: evidenceFrom(results.practice), input, report: analyse({ ...input, evidence }) }
    // Finished papers never change, so their ids are enough.
  }, [progress, finished, study, now])
  return { ...insights, mocks, study, now }
}
