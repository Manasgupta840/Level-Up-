import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { BesideAi } from '../components/BesideAi'
import { LevelMark } from '../components/LevelMark'
import { Pager } from '../components/Pager'
import { QuestionCard } from '../components/QuestionCard'
import { ResetAnswers } from '../components/ResetAnswers'
import { InlineText } from '../components/RichText'
import { LEVELS, LEVEL_NAME, loadQuestions, topics, type Question } from '../lib/data'
import { answersIn, bookmarksIn, setAnswer, setSaved, useProgress } from '../lib/store'

const PAGE_SIZE = 20

export function Saved() {
  const progress = useProgress()
  const [params, setParams] = useSearchParams()
  const [banks, setBanks] = useState<Record<string, Question[]>>({})
  const [failed, setFailed] = useState(false)
  // A question removed here stays on the page until the student leaves, so a slip can be undone.
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set())
  useEffect(() => {
    document.title = 'Saved questions | Level Up'
  }, [])

  const sets = topics.flatMap((topic) =>
    LEVELS.map((level) => {
      const marks = bookmarksIn(progress, topic.id, level)
      return { topic, level, key: `${topic.id}/${level}`, marks, ids: Object.keys(marks).filter((id) => marks[id].b || removed.has(id)) }
    }).filter((s) => s.ids.length),
  )
  const needed = sets.map((s) => s.key).join()

  useEffect(() => {
    if (!needed) return
    let live = true
    Promise.all(
      needed.split(',').map(async (key) => {
        const [topic, level] = key.split('/')
        return [key, await loadQuestions(topic, level as (typeof LEVELS)[number])] as const
      }),
    ).then(
      (list) => live && setBanks(Object.fromEntries(list)),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [needed])

  const loading = sets.some((s) => !banks[s.key])
  // In syllabus order, so related questions sit together. Leaves out questions that no longer exist.
  const all = sets.flatMap(({ topic, level, key, marks, ids }) =>
    (banks[key] ?? []).filter((q) => ids.includes(q.id)).map((q) => ({ id: q.id, q, topic, level, saved: marks[q.id].b })),
  )

  const inUse = topics.filter((t) => all.some((m) => m.topic === t))
  const topic = inUse.find((t) => t.id === params.get('topic'))
  const level = LEVELS.find((l) => l === params.get('level'))
  const shown = all.filter((m) => (!topic || m.topic === topic) && (!level || m.level === level))
  const answered = shown.flatMap((m) => {
    const a = answersIn(progress, m.topic.id, m.level)[m.id]
    return a && a.s >= 0 ? [{ topic: m.topic.id, level: m.level, id: m.id, wrong: a.c && a.s !== m.q.answer }] : []
  })
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page'))) || 1))
  const first = (page - 1) * PAGE_SIZE
  const current = shown.slice(first, first + PAGE_SIZE)
  const notes = inUse.filter((t) => t.note && current.some((m) => m.topic === t))
  const savedCount = all.filter((m) => m.saved).length

  const lastPage = useRef(page)
  useEffect(() => {
    if (loading || lastPage.current === page) return
    lastPage.current = page
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page, loading])

  const go = (next: { topic?: string; level?: string; page?: number }) => {
    const p = new URLSearchParams()
    const t = next.topic ?? topic?.id
    const l = next.level ?? level
    if (t) p.set('topic', t)
    if (l) p.set('level', l)
    if (next.page && next.page > 1) p.set('page', String(next.page))
    setParams(p)
  }
  const save = (m: (typeof all)[number], b: boolean) => {
    setRemoved((s) => new Set(s).add(m.id))
    setSaved(m.topic.id, m.level, m.id, b)
  }
  const select = 'min-h-11 min-w-0 max-w-full rounded-md border border-control bg-surface px-3'

  return (
    <>
      <h1 className="text-3xl font-bold">Saved questions</h1>
      {failed ? (
        <div className="mt-8 rounded-lg border border-line bg-surface p-6">
          <p className="font-semibold">The questions could not be loaded.</p>
          <p className="text-muted">Check your internet connection, then reload the page.</p>
          <button type="button" onClick={() => location.reload()} className="mt-4 min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand">Reload page</button>
        </div>
      ) : loading ? (
        <p role="status" className="mt-8 min-h-dvh text-muted">Loading questions…</p>
      ) : !all.length ? (
        <div className="mt-8 rounded-lg border border-dashed border-control p-6">
          <p className="font-semibold">No saved questions yet.</p>
          <p className="text-muted">Press “Save” on any practice question, and it will be kept here for revision.</p>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand">Choose a topic</Link>
        </div>
      ) : (
        <BesideAi>
          <div className="max-w-4xl">
            <p className="mt-2 text-muted tabular-nums">{savedCount} saved for revision.</p>
            <div className="mt-5 mb-4 flex flex-wrap items-center gap-3">
              <select aria-label="Topic" value={topic?.id ?? ''} onChange={(e) => go({ topic: e.target.value })} className={select}>
                <option value="">All topics</option>
                {inUse.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select aria-label="Level" value={level ?? ''} onChange={(e) => go({ level: e.target.value })} className={select}>
                <option value="">All levels</option>
                {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_NAME[l]}</option>)}
              </select>
              {shown.length > 0 && <p className="text-muted tabular-nums">Showing {first + 1}–{first + current.length} of {shown.length}</p>}
              <ResetAnswers answered={answered} from="these saved questions" onReset={() => go({ page: 1 })} />
            </div>
            {notes.map((t) => (
              <details key={t.id} className="mb-4 rounded-md border border-line bg-surface px-4">
                <summary className="min-h-11 cursor-pointer content-center font-semibold">{t.name}: {(t.noteTitle ?? 'About these questions').toLowerCase()}</summary>
                <p className="max-w-[70ch] pb-3"><InlineText text={t.note!} /></p>
              </details>
            ))}
            {!shown.length && <p className="text-muted">No saved questions match these filters.</p>}
            <div className="space-y-5">
              {current.map((m, i) => {
                const answer = answersIn(progress, m.topic.id, m.level)[m.id]
                return (
                  <QuestionCard
                    key={m.id}
                    q={m.q}
                    number={first + i + 1}
                    topic={m.topic}
                    label={
                      <span className="flex items-center gap-1.5 text-sm text-muted">
                        <LevelMark level={m.level} />
                        <span><span className="sr-only">Level: </span>{LEVEL_NAME[m.level]}, {m.topic.name}</span>
                      </span>
                    }
                    answer={answer && answer.s >= 0 ? answer : undefined}
                    onChange={(a) => setAnswer(m.topic.id, m.level, m.id, a)}
                    saved={m.saved}
                    onSave={(b) => save(m, b)}
                  />
                )
              })}
            </div>
            {pages > 1 && <Pager page={page} pages={pages} onGo={(p) => go({ page: p })} />}
          </div>
        </BesideAi>
      )}
    </>
  )
}
