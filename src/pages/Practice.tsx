import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { LevelMark } from '../components/LevelMark'
import { QuestionCard } from '../components/QuestionCard'
import { InlineText } from '../components/RichText'
import { LEVELS, LEVEL_NAME, countOf, loadQuestions, topics, type Level, type Question, type Topic } from '../lib/data'
import { answersIn, clearSet, rememberPlace, setAnswer, useProgress } from '../lib/store'
import { NotFound } from './NotFound'

const PAGE_SIZE = 20

export function Practice() {
  const { topicId, level } = useParams()
  const topic = topics.find((t) => t.id === topicId)
  if (!topic) return <NotFound />
  if (!level) return <Navigate replace to={`/${topic.id}/${LEVELS.find((l) => countOf(topic.id, l)) ?? 'easy'}`} />
  if (!LEVELS.includes(level as Level)) return <NotFound />
  return <PracticeSet key={`${topic.id}/${level}`} topic={topic} level={level as Level} />
}

function PracticeSet({ topic, level }: { topic: Topic; level: Level }) {
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [params, setParams] = useSearchParams()
  const saved = answersIn(useProgress(), topic.id, level)
  const answers = Object.fromEntries(Object.entries(saved).filter(([, a]) => a.s >= 0)) // Leaves out cleared answers.

  useEffect(() => {
    let live = true
    loadQuestions(topic.id, level).then(
      (list) => live && setQuestions(list),
      () => live && setFailed(true),
    )
    document.title = `${topic.name}, ${LEVEL_NAME[level]} | Level Up`
    return () => {
      live = false
    }
  }, [topic, level])

  const numbered = (questions ?? []).map((q, i) => ({ q, number: i + 1 }))
  const details = topic.details.filter((d) => numbered.some(({ q }) => q.detail === d))
  const detail = details.find((d) => d === params.get('detail')) ?? ''
  const shown = detail ? numbered.filter(({ q }) => q.detail === detail) : numbered
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page'))) || 1))
  const current = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    if (questions?.length && !detail) rememberPlace(topic.id, level, page)
  }, [questions, detail, topic, level, page])

  const firstPage = useRef(page)
  useEffect(() => {
    if (!questions || firstPage.current === page) return
    firstPage.current = page
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page, questions])

  const go = (next: { page?: number; detail?: string }) => {
    const p = new URLSearchParams()
    const d = next.detail ?? detail
    if (d) p.set('detail', d)
    if (next.page && next.page > 1) p.set('page', String(next.page))
    setParams(p)
  }

  const checked = numbered.filter(({ q }) => answers[q.id]?.c)
  const correct = checked.filter(({ q }) => answers[q.id].s === q.answer).length

  return (
    <>
      <Link to="/" className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">All topics</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">{topic.name}</h1>

      <nav aria-label="Level" className="mt-5 grid grid-cols-3 gap-1 rounded-lg bg-sunken p-1 sm:inline-grid sm:min-w-96">
        {LEVELS.map((l) => (
          <Link
            key={l}
            to={`/${topic.id}/${l}`}
            aria-current={l === level ? 'page' : undefined}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-md px-3 font-semibold ${l === level ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            <LevelMark level={l} />
            {LEVEL_NAME[l]}
            <span className="text-sm font-normal text-muted tabular-nums">{countOf(topic.id, l)}</span>
          </Link>
        ))}
      </nav>

      {failed ? (
        <div className="mt-8 rounded-lg border border-line bg-surface p-6">
          <p className="font-semibold">The questions could not be loaded.</p>
          <p className="text-muted">Check your internet connection, then reload the page.</p>
          <button type="button" onClick={() => location.reload()} className="mt-4 min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand">Reload page</button>
        </div>
      ) : !questions ? (
        <p role="status" className="mt-8 min-h-dvh text-muted">Loading questions…</p>
      ) : !questions.length ? (
        <div className="mt-8 rounded-lg border border-dashed border-control p-6">
          <p className="font-semibold">No {LEVEL_NAME[level].toLowerCase()} questions here yet.</p>
          <p className="text-muted">Try another level above, or <Link to="/" className="text-brand underline">choose another topic</Link>.</p>
        </div>
      ) : (
        <div className="mt-6 items-start gap-8 lg:grid lg:grid-cols-[1fr_17rem]">
          <aside aria-label="Your progress" className="rounded-lg border border-line bg-surface p-4 lg:sticky lg:top-4 lg:order-last">
            <p className="font-semibold tabular-nums">{checked.length} of {numbered.length} checked</p>
            <div aria-hidden className="mt-2 flex h-2 overflow-hidden rounded-full bg-sunken">
              <span className="bg-correct" style={{ width: `${(correct / numbered.length) * 100}%` }} />
              <span className="bg-wrong" style={{ width: `${((checked.length - correct) / numbered.length) * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted tabular-nums">{correct} correct, {checked.length - correct} wrong</p>

            <nav aria-label="Questions on this page" className="mt-4 grid grid-cols-7 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
              {current.map(({ q, number }) => {
                const a = answers[q.id]
                const [style, text] = !a
                  ? ['border-control text-muted', 'not answered']
                  : !a.c
                    ? ['border-brand bg-brand-soft', 'selected, not checked']
                    : a.s === q.answer
                      ? ['border-correct bg-correct text-surface', 'correct']
                      : ['border-wrong bg-wrong text-surface', 'wrong']
                return (
                  <a key={q.id} href={`#q${number}`} aria-label={`Question ${number}, ${text}`} className={`grid size-10 place-items-center rounded-full border-2 text-sm font-bold tabular-nums ${style}`}>
                    {number}
                  </a>
                )
              })}
            </nav>

            {Object.keys(answers).length > 0 && (
              <div className="mt-3">
                {confirmClear ? (
                  <div className="text-sm">
                    <p>Clear all your {LEVEL_NAME[level].toLowerCase()} answers for this topic?</p>
                    <button type="button" onClick={() => { clearSet(topic.id, level); setConfirmClear(false) }} className="min-h-11 pr-4 font-semibold text-wrong hover:underline">Clear answers</button>
                    <button type="button" autoFocus onClick={() => setConfirmClear(false)} className="min-h-11 font-semibold text-brand hover:underline">Keep them</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmClear(true)} className="min-h-11 text-sm font-semibold text-brand hover:underline">Start this level again</button>
                )}
              </div>
            )}
          </aside>

          <div className="mt-6 min-w-0 lg:mt-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted tabular-nums">
                Showing {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + current.length} of {shown.length}
              </p>
              {details.length > 1 && (
                <label className="flex max-w-full items-center gap-2">
                  <span className="text-sm text-muted">Show</span>
                  <select value={detail} onChange={(e) => go({ detail: e.target.value })} className="min-h-11 min-w-0 rounded-md border border-control bg-surface px-3">
                    <option value="">All of this topic</option>
                    {details.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </label>
              )}
            </div>
            {questions.some((q) => q.sample) && (
              <p className="mb-4 rounded-md bg-brand-soft px-4 py-2 text-sm">These are sample questions for testing the site.</p>
            )}
            {topic.note && (
              <details className="mb-4 rounded-md border border-line bg-surface px-4">
                <summary className="min-h-11 cursor-pointer content-center font-semibold">How to read the code</summary>
                <p className="max-w-[70ch] pb-3"><InlineText text={topic.note} /></p>
              </details>
            )}
            <div className="space-y-5">
              {current.map(({ q, number }) => (
                <QuestionCard key={q.id} q={q} number={number} answer={answers[q.id]} onChange={(a) => setAnswer(topic.id, level, q.id, a)} />
              ))}
            </div>
            {pages > 1 && <Pager page={page} pages={pages} onGo={(p) => go({ page: p })} />}
          </div>
        </div>
      )}
    </>
  )
}

function Pager({ page, pages, onGo }: { page: number; pages: number; onGo: (page: number) => void }) {
  const near = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1)
  const btn = 'min-h-11 min-w-11 rounded-md px-3 font-semibold tabular-nums'
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-1">
      <button type="button" disabled={page === 1} onClick={() => onGo(page - 1)} className={`${btn} hover:bg-sunken disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent`}>Previous</button>
      {near.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - near[i - 1] > 1 && <span aria-hidden className="px-1 text-muted">…</span>}
          <button type="button" aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined} onClick={() => onGo(p)} className={`${btn} ${p === page ? 'bg-brand text-on-brand' : 'hover:bg-sunken'}`}>{p}</button>
        </span>
      ))}
      <button type="button" disabled={page === pages} onClick={() => onGo(page + 1)} className={`${btn} hover:bg-sunken disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent`}>Next</button>
    </nav>
  )
}
