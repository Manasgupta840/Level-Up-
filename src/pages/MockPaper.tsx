import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ResultBar } from '../components/ProgressChart'
import { BesideAi } from '../components/BesideAi'
import { LevelMark } from '../components/LevelMark'
import { QuestionCard } from '../components/QuestionCard'
import { InlineText } from '../components/RichText'
import { LEVELS, LEVEL_NAME, loadQuestions, topics, type Question } from '../lib/data'
import { duration, marksText } from '../lib/format'
import { changeItem, isOver, scoreOf, submitMock, timeUsed, useMocks, type Item, type Mock } from '../lib/mocks'
import { bookmarksIn, setSaved, useProgress } from '../lib/store'

const WARN_AT = 5 * 60_000
const primary = 'min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90'
const secondary = 'min-h-11 rounded-md border border-control bg-surface px-4 font-semibold hover:bg-sunken disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-surface'

type Questions = Map<string, Question>

export function MockPaper() {
  const { mockId } = useParams()
  const mock = useMocks().find((m) => m.id === mockId)
  if (!mock)
    return (
      <>
        <h1 className="text-3xl font-bold">Paper not found</h1>
        <p className="mt-2 text-muted">Mock papers are saved only in the browser they were taken in.</p>
        <Link to="/mock-test" className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand underline">Go to mock tests</Link>
      </>
    )
  return <Loaded key={mock.id} mock={mock} />
}

function Loaded({ mock }: { mock: Mock }) {
  const [questions, setQuestions] = useState<Questions | null>(null)
  const [failed, setFailed] = useState(false)
  const [, timeUp] = useReducer((n: number) => n + 1, 0)
  const over = isOver(mock)

  // The questions of a paper never change, so they are loaded once.
  const items = useRef(mock.items)
  useEffect(() => {
    let live = true
    const files = [...new Map(items.current.map((i) => [`${i.topic}/${i.level}`, i])).values()]
    Promise.all(files.map((f) => loadQuestions(f.topic, f.level))).then(
      (lists) => live && setQuestions(new Map(lists.flat().map((q) => [q.id, q]))),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    document.title = `${over ? 'Mock test result' : 'Mock test'} | Level Up`
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [over])

  if (failed)
    return (
      <div className="rounded-lg border border-line bg-surface p-6">
        <p className="font-semibold">The questions could not be loaded.</p>
        <p className="text-muted">Your answers are saved. Check your internet connection, then reload the page.</p>
        <button type="button" onClick={() => location.reload()} className={`mt-4 ${primary}`}>Reload page</button>
      </div>
    )
  if (!questions) return <p role="status" className="min-h-dvh text-muted">Loading questions…</p>
  return over ? <Result mock={mock} questions={questions} /> : <Running mock={mock} questions={questions} onTimeUp={timeUp} />
}

function Clock({ ends, onTimeUp }: { ends: number; onTimeUp: () => void }) {
  const [left, setLeft] = useState(() => ends - Date.now())
  useEffect(() => {
    const tick = () => {
      setLeft(ends - Date.now())
      if (Date.now() >= ends) onTimeUp()
    }
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [ends, onTimeUp])
  const s = Math.max(0, Math.ceil(left / 1000))
  const low = left <= WARN_AT
  return (
    <p className={`rounded-md px-3 py-1.5 font-semibold ${low ? 'bg-wrong-soft text-wrong' : 'bg-sunken'}`}>
      <span className="sm:sr-only">Time </span><span className="hidden sm:inline" aria-hidden>Time left </span>
      <span role="timer" className="text-lg font-bold tabular-nums">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</span>
      <span role="status" className="sr-only">{low ? 'Less than 5 minutes left' : ''}</span>
    </p>
  )
}

const stateOf = (i: Item) => (i.s !== undefined ? 'answered' : i.v ? 'skipped' : 'new')
const DOT = { answered: 'border-brand bg-brand text-on-brand', skipped: 'border-ink border-dashed', new: 'border-control text-muted' }
const STATE_NAME = { answered: 'answered', skipped: 'not answered', new: 'not seen yet' }
const Flag = () => <span aria-hidden className="absolute -top-1 -right-1 size-3.5 rounded-full border-2 border-surface bg-medium" />

function Running({ mock, questions, onTimeUp }: { mock: Mock; questions: Questions; onTimeUp: () => void }) {
  const { items } = mock
  // After a reload, carry on at the furthest question reached.
  const [at, setAt] = useState(() => Math.max(0, items.map((i) => !!i.v).lastIndexOf(true)))
  const dialog = useRef<HTMLDialogElement>(null)
  const item = items[at]
  const q = questions.get(item.id)
  const note = topics.find((t) => t.id === item.topic)
  const last = at === items.length - 1
  const only = topics.find((t) => t.id === mock.topic)

  useEffect(() => {
    if (!item.v) changeItem(mock.id, at, { v: true })
  }, [mock.id, at, item.v])

  const go = (to: number) => {
    setAt(to)
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('question')?.focus({ preventScroll: true })
  }
  const count = (state: keyof typeof DOT) => items.filter((i) => stateOf(i) === state).length
  const marked = items.filter((i) => i.m).length
  const answered = count('answered')

  return (
    <>
      <h1 className="sr-only">Mock test{only && `: ${only.name}`}</h1>
      <div className="sticky top-(--header) z-10 -mx-4 -mt-8 flex items-center justify-between gap-3 border-b border-line bg-page px-4 py-2 sm:-mx-6 sm:-mt-10 sm:px-6">
        <Clock ends={mock.ends} onTimeUp={onTimeUp} />
        {only && <p className="hidden min-w-0 truncate font-semibold sm:block">{only.name}</p>}
        <button type="button" onClick={() => dialog.current?.showModal()} className={primary}>Submit paper</button>
      </div>

      <div className="mt-5 items-start gap-8 lg:grid lg:grid-cols-[1fr_19rem]">
        <div id="question" tabIndex={-1} className="min-w-0 outline-none">
          {q ? (
            <QuestionCard key={q.id} mode="exam" q={q} topic={note} number={at + 1} answer={item.s === undefined ? undefined : { s: item.s, c: false }} onChange={(a) => a && changeItem(mock.id, at, { s: a.s })} />
          ) : (
            <p className="rounded-lg border border-line bg-surface p-6">This question is no longer available. Leave it blank, it costs no marks.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={at === 0} onClick={() => go(at - 1)} className={secondary}>Previous</button>
            <button type="button" disabled={item.s === undefined} onClick={() => changeItem(mock.id, at, { s: undefined })} className={secondary}>Clear answer</button>
            <button type="button" aria-pressed={!!item.m} onClick={() => changeItem(mock.id, at, { m: !item.m })} className={secondary}>{item.m ? 'Remove review mark' : 'Mark for review'}</button>
            <button type="button" onClick={() => (last ? dialog.current?.showModal() : go(at + 1))} className={`${primary} sm:ml-auto`}>{last ? 'Finish' : 'Next question'}</button>
          </div>
          {note?.note && (
            <details key={note.id} className="mt-4 rounded-md border border-line bg-surface px-4">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">{note.noteTitle ?? 'About these questions'}</summary>
              <p className="max-w-[70ch] pb-3"><InlineText text={note.note} /></p>
            </details>
          )}
        </div>

        <aside aria-label="All questions" className="mt-6 rounded-lg border border-line bg-surface p-4 lg:sticky lg:top-[calc(var(--header)+5rem)] lg:mt-0">
          <p className="font-semibold tabular-nums">{answered} of {items.length} answered</p>
          <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5">
            {items.map((i, n) => (
              <button
                key={i.id}
                type="button"
                onClick={() => go(n)}
                aria-current={n === at ? 'step' : undefined}
                aria-label={`Question ${n + 1}, ${STATE_NAME[stateOf(i)]}${i.m ? ', marked for review' : ''}`}
                className={`relative grid size-10 place-items-center rounded-full border-2 text-sm font-bold tabular-nums ${DOT[stateOf(i)]} ${n === at ? 'outline-3 outline-offset-1 outline-brand' : ''}`}
              >
                {n + 1}
                {i.m && <Flag />}
              </button>
            ))}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted">
            {(['answered', 'skipped', 'new'] as const).map((s) => (
              <li key={s} className="flex items-center gap-2"><span aria-hidden className={`size-4 shrink-0 rounded-full border-2 ${DOT[s]}`} /><span className="first-letter:uppercase">{STATE_NAME[s]}</span> {count(s)}</li>
            ))}
            <li className="flex items-center gap-2"><span aria-hidden className="mx-0.5 size-3 shrink-0 rounded-full bg-medium" />For review {marked}</li>
          </ul>
        </aside>
      </div>

      <dialog ref={dialog} aria-labelledby="submit-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-6 text-ink backdrop:bg-black/50">
        <h2 id="submit-title" className="text-xl font-bold">Submit your paper?</h2>
        <p className="mt-2 tabular-nums">
          You answered {answered} of {items.length} questions{marked > 0 && ` and marked ${marked} for review`}. You cannot change answers after submitting.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className={secondary}>Keep working</button>
          <button type="button" onClick={() => submitMock(mock.id)} className={primary}>Submit paper</button>
        </div>
      </dialog>
    </>
  )
}

const outcomeOf = (i: Item) => (i.s === undefined ? 'blank' : i.s === i.key ? 'correct' : 'wrong')
const FILTERS = { all: 'All', wrong: 'Wrong', blank: 'Blank', correct: 'Correct' }

function Result({ mock, questions }: { mock: Mock; questions: Questions }) {
  const [filter, setFilter] = useState<keyof typeof FILTERS>('all')
  const progress = useProgress()
  const r = scoreOf(mock)
  const needed = r.max * mock.cutoff
  const passed = r.score >= needed
  const lost = r.wrong * mock.marks * mock.penalty
  const numbered = mock.items.map((item, i) => ({ item, number: i + 1 }))
  const shown = numbered.filter(({ item }) => filter === 'all' || outcomeOf(item) === filter)
  const total = { all: mock.items.length, correct: r.correct, wrong: r.wrong, blank: r.blank }
  const only = topics.find((t) => t.id === mock.topic)
  const byDetail = (only?.details ?? []).map((d) => ({ id: d.id, label: <>{d.name}</>, items: mock.items.filter((i) => questions.get(i.id)?.detail === d.name) }))
  const byTopic = topics.map((t) => ({ id: t.id, label: <>{t.name}</>, items: mock.items.filter((i) => i.topic === t.id) }))
  const byLevel = LEVELS.map((l) => ({ id: l, label: <span className="inline-flex items-center gap-1.5"><LevelMark level={l} />{LEVEL_NAME[l]}</span>, items: mock.items.filter((i) => i.level === l) }))

  return (
    <>
      <Link to="/mock-test" className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">All mock tests</Link>
      <h1 className="text-3xl font-bold">Your result</h1>
      <p className="mt-1 text-muted">{only ? `${only.name}. ` : 'Full paper. '}{new Date(mock.started).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}{mock.submitted === undefined && '. Submitted when time ran out.'}</p>

      <section aria-label="Score" className="mt-5 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <p className="tabular-nums"><strong className="text-5xl">{marksText(r.score)}</strong> <span className="text-xl text-muted">/ {r.max} marks</span></p>
          <p className={`rounded-md px-3 py-1.5 font-semibold ${passed ? 'bg-correct-soft text-correct' : 'bg-wrong-soft text-wrong'}`}>
            {passed ? `You cleared the ${needed}-mark cut-off` : `${marksText(needed - r.score)} marks below the ${needed}-mark cut-off`}
          </p>
        </div>
        <ResultBar correct={r.correct} wrong={r.wrong} total={mock.items.length} className="mt-4 h-3" />
        <p className="mt-3 tabular-nums">
          {r.correct} correct, {r.wrong} wrong, {r.blank} blank. {lost > 0 && `Wrong answers cost you ${lost} marks. `}Time used: {duration(timeUsed(mock))}.
        </p>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
        {only ? <Breakdown title="By sub-topic" mock={mock} rows={byDetail} /> : <Breakdown title="By topic" mock={mock} rows={byTopic} />}
        <Breakdown title="By level" mock={mock} rows={byLevel} />
      </div>

      <section aria-labelledby="solutions" className="mt-10">
        <h2 id="solutions" className="text-xl font-bold">Answers and solutions</h2>
        <div role="group" aria-label="Show questions" className="mt-3 mb-5 flex flex-wrap gap-2">
          {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
            <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)} className={`min-h-11 rounded-md border px-4 font-semibold tabular-nums ${f === filter ? 'border-brand bg-brand-soft text-brand' : 'border-control bg-surface hover:bg-sunken'}`}>
              {FILTERS[f]} {total[f]}
            </button>
          ))}
        </div>
        <BesideAi>
          <div className="max-w-4xl space-y-5">
            {shown.map(({ item, number }) => {
              const q = questions.get(item.id)
              return q ? (
                <QuestionCard
                  key={item.id}
                  mode="review"
                  q={q}
                  topic={topics.find((t) => t.id === item.topic)}
                  number={number}
                  answer={{ s: item.s ?? -1, c: true }}
                  saved={bookmarksIn(progress, item.topic, item.level)[item.id]?.b}
                  onSave={(b) => setSaved(item.topic, item.level, item.id, b)}
                />
              ) : (
                <p key={item.id} className="rounded-lg border border-line bg-surface p-6">Question {number} is no longer available.</p>
              )
            })}
            {!shown.length && <p className="text-muted">No questions here.</p>}
          </div>
        </BesideAi>
      </section>
    </>
  )
}

function Breakdown({ title, mock, rows }: { title: string; mock: Mock; rows: { id: string; label: React.ReactNode; items: Item[] }[] }) {
  return (
    <section>
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
        {rows.filter((row) => row.items.length).map((row) => {
          const r = scoreOf(mock, row.items)
          return (
            <li key={row.id} className="px-4 py-3">
              <p className="flex justify-between gap-4"><span className="font-semibold">{row.label}</span><span className="shrink-0 tabular-nums">{marksText(r.score)} / {r.max}</span></p>
              <ResultBar correct={r.correct} wrong={r.wrong} total={row.items.length} className="mt-1.5 h-2" />
              <p className="mt-1 text-sm text-muted tabular-nums">{r.correct} correct, {r.wrong} wrong, {r.blank} blank</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
