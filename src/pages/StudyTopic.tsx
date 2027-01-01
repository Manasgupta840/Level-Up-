import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router'
import { ExplainPanel } from '../components/ExplainPanel'
import { LevelMark } from '../components/LevelMark'
import { Pager } from '../components/Pager'
import { QuestionCard } from '../components/QuestionCard'
import { ResetAnswers } from '../components/ResetAnswers'
import { InlineText, RichText } from '../components/RichText'
import { useAccount, useAiVisible } from '../lib/account'
import { SELECTION_LIMIT, sectionOf, type Passage } from '../lib/aiContext'
import { LEVELS, LEVEL_NAME, loadArticle, loadQuestions, minutesOf, questionIds, topics, type Detail, type Level, type Question, type Topic } from '../lib/data'
import { answersIn, bookmarksIn, setAnswer, setSaved, useProgress } from '../lib/store'
import { NOTE_LIMIT, setNote, setRead, studyKey, useKept, useStudy } from '../lib/study'
import { useStudyTimer } from '../lib/time'
import { NotFound } from './NotFound'

const PAGE_SIZE = 20

export function StudyTopic() {
  const { topicId, detailId } = useParams()
  const topic = topics.find((t) => t.id === topicId)
  if (!topic) return <NotFound />
  if (!detailId) return <Navigate replace to={`/study#${topic.id}`} />
  const detail = topic.details.find((d) => d.id === detailId)
  if (!detail) return <NotFound />
  return <Page key={`${topic.id}/${detail.id}`} topic={topic} detail={detail} />
}

function Page({ topic, detail }: { topic: Topic; detail: Detail }) {
  const [params] = useSearchParams()
  const minutes = minutesOf(topic.id, detail.id)
  const ids = questionIds(topic.id, detail.id)
  const total = LEVELS.reduce((n, l) => n + ids[l].length, 0)
  const practice = params.get('tab') === 'practice'
  const at = topic.details.indexOf(detail)
  const previous = topic.details[at - 1]
  const next = topic.details[at + 1]
  useEffect(() => {
    document.title = `${detail.name} | Level Up`
  }, [detail])

  const tab = (on: boolean) => `flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-semibold ${on ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink'}`
  const step = 'inline-flex min-h-11 items-center font-medium text-brand hover:underline'
  return (
    <>
      <Link to={`/study#${topic.id}`} className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">Study: {topic.name}</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">{detail.name}</h1>

      <nav aria-label="Sections" className="mt-5 flex gap-1 rounded-lg bg-sunken p-1 sm:inline-flex">
        <Link to="?" replace aria-current={practice ? undefined : 'page'} className={`flex-1 ${tab(!practice)}`}>
          Read {minutes && <span className="text-sm font-normal whitespace-nowrap text-muted">{minutes} min</span>}
        </Link>
        <Link to="?tab=practice" replace aria-current={practice ? 'page' : undefined} className={`flex-1 ${tab(practice)}`}>
          Practice <span className="text-sm font-normal text-muted tabular-nums">{total}</span>
        </Link>
        <a href="#notes" className={`flex-1 lg:hidden ${tab(false)}`}>Notes</a>
      </nav>

      <div className="mt-6 items-start gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {practice ? <PracticePart topic={topic} detail={detail} /> : <ArticlePart topic={topic} detail={detail} total={total} />}
          <nav aria-label="Other sub-topics" className="mt-8 flex flex-wrap justify-between gap-x-6 border-t border-line pt-4">
            {previous ? <Link to={`/study/${topic.id}/${previous.id}`} className={step}>Previous: {previous.name}</Link> : <span />}
            {next && <Link to={`/study/${topic.id}/${next.id}`} className={step}>Next: {next.name}</Link>}
          </nav>
        </div>
        <Notes id={studyKey(topic.id, detail.id)} />
      </div>
    </>
  )
}

function LoadFailed({ what }: { what: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-6">
      <p className="font-semibold">The {what} could not be loaded.</p>
      <p className="text-muted">Check your internet connection, then reload the page.</p>
      <button type="button" onClick={() => location.reload()} className="mt-4 min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand">Reload page</button>
    </div>
  )
}

const short = (text: string) => {
  const line = text.replace(/\s+/g, ' ')
  return line.length > 60 ? `${line.slice(0, 60).trimEnd()}…` : line
}

/** The text the student has selected inside an element. */
function useSelectionIn(ref: RefObject<HTMLElement | null>) {
  const [selected, setSelected] = useState('')
  useEffect(() => {
    const update = () => {
      const s = getSelection()
      const inside = !!s?.rangeCount && !!ref.current?.contains(s.getRangeAt(0).commonAncestorContainer)
      const text = inside ? s.toString().trim() : ''
      setSelected(text.length > 2 ? text.slice(0, SELECTION_LIMIT) : '')
    }
    document.addEventListener('selectionchange', update)
    return () => document.removeEventListener('selectionchange', update)
  }, [ref])
  return selected
}

function ArticlePart({ topic, detail, total }: { topic: Topic; detail: Detail; total: number }) {
  const [text, setText] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const key = studyKey(topic.id, detail.id)
  const read = useStudy()[key]?.r ?? false
  const { hash } = useLocation()
  const [passage, setPassage] = useState<Passage | null>(null)
  const body = useRef<HTMLDivElement>(null)
  const selected = useSelectionIn(body)
  const aiVisible = useAiVisible()

  useEffect(() => {
    let live = true
    loadArticle(topic.id, detail.id).then(
      (t) => live && setText(t),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, detail])

  // The notes sit below the article on phones, so their place is only known once it has loaded.
  const ready = text !== null
  useStudyTimer('read', key, !!text)
  useEffect(() => {
    if (ready && hash === '#notes') document.getElementById('notes')?.scrollIntoView({ behavior: 'instant' })
  }, [ready, hash])

  if (failed) return <LoadFailed what="article" />
  if (text === null) return <p role="status" className="min-h-dvh text-muted">Loading the article…</p>
  const practise = total > 0 && (
    <Link to="?tab=practice" replace className="inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90">Practise {total} questions</Link>
  )
  if (!text)
    return (
      <div className="rounded-lg border border-dashed border-control p-6">
        <p className="font-semibold">This article is coming soon.</p>
        <p className="mb-4 text-muted">You can already practise its questions and write your own notes.</p>
        {practise}
      </div>
    )
  const explain = (line: string) => {
    const title = line === '## Explanation' ? detail.name : line.replace(/^#+ /, '').replace(/[`*]/g, '')
    return (
      <button type="button" aria-label={`Explain ${title} with AI`} onClick={() => setPassage({ title, text: sectionOf(text, line), about: key })} className="-my-2 min-h-11 shrink-0 rounded-md px-3 text-base font-medium text-brand select-none hover:bg-brand-soft">
        Explain
      </button>
    )
  }
  return (
    <article className="rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div ref={body} className="max-w-[70ch] text-lg"><RichText text={text} article headingAction={aiVisible ? explain : undefined} /></div>
      {aiVisible && selected && !passage && (
        <button
          type="button"
          onPointerDown={(e) => e.preventDefault()} // Keeps the text selected.
          onClick={() => setPassage({ title: `“${short(selected)}”`, text: selected, about: key, article: text })}
          className="fixed bottom-4 left-1/2 z-10 min-h-11 -translate-x-1/2 rounded-md bg-brand px-5 font-semibold whitespace-nowrap text-on-brand shadow-lg hover:opacity-90"
        >
          Explain selected text
        </button>
      )}
      {passage && <ExplainPanel passage={passage} onClose={() => setPassage(null)} />}
      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        {practise}
        <button type="button" aria-pressed={read} onClick={() => setRead(key, !read)} className={`min-h-11 rounded-md border px-5 font-semibold ${read ? 'border-brand bg-brand-soft text-brand' : 'border-control hover:bg-sunken'}`}>
          {read ? '✓ Marked as read' : 'Mark as read'}
        </button>
      </div>
    </article>
  )
}

function PracticePart({ topic, detail }: { topic: Topic; detail: Detail }) {
  const [questions, setQuestions] = useState<{ q: Question; level: Level }[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [page, setPage] = useState(1)
  const top = useRef<HTMLParagraphElement>(null)
  const progress = useProgress()
  useStudyTimer('practice', topic.id, !!questions?.length)

  useEffect(() => {
    let live = true
    const ids = questionIds(topic.id, detail.id)
    const used = LEVELS.filter((l) => ids[l].length)
    Promise.all(used.map(async (level) => (await loadQuestions(topic.id, level)).filter((q) => q.detail === detail.name).map((q) => ({ q, level })))).then(
      (lists) => live && setQuestions(lists.flat()),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, detail])

  if (failed) return <LoadFailed what="questions" />
  if (!questions) return <p role="status" className="min-h-dvh text-muted">Loading questions…</p>
  if (!questions.length) return <p className="rounded-lg border border-dashed border-control p-6">No questions on this sub-topic yet.</p>

  const answerOf = (id: string, level: Level) => {
    const a = answersIn(progress, topic.id, level)[id]
    return a && a.s >= 0 ? a : undefined
  }
  const checked = questions.filter(({ q, level }) => answerOf(q.id, level)?.c)
  const correct = checked.filter(({ q, level }) => answerOf(q.id, level)?.s === q.answer).length
  const answered = questions.flatMap(({ q, level }) => {
    const a = answerOf(q.id, level)
    return a ? [{ topic: topic.id, level, id: q.id, wrong: a.c && a.s !== q.answer }] : []
  })
  const pages = Math.ceil(questions.length / PAGE_SIZE)
  const first = (page - 1) * PAGE_SIZE
  const go = (p: number) => {
    setPage(p)
    top.current?.scrollIntoView({ behavior: 'instant' })
    top.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p ref={top} tabIndex={-1} className="scroll-mt-4 text-muted tabular-nums outline-none">
          {checked.length} of {questions.length} checked, {correct} correct. Easy questions come first.
        </p>
        <ResetAnswers answered={answered} from={detail.name} onReset={() => setPage(1)} />
      </div>
      {topic.note && (
        <details className="mb-4 rounded-md border border-line bg-surface px-4">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">{topic.noteTitle ?? 'About these questions'}</summary>
          <p className="max-w-[70ch] pb-3"><InlineText text={topic.note} /></p>
        </details>
      )}
      <div className="space-y-5">
        {questions.slice(first, first + PAGE_SIZE).map(({ q, level }, i) => (
          <QuestionCard
            key={q.id}
            q={q}
            number={first + i + 1}
            topic={topic}
            onOwnPage
            label={<span className="flex items-center gap-1.5 text-sm text-muted"><LevelMark level={level} /><span><span className="sr-only">Level: </span>{LEVEL_NAME[level]}</span></span>}
            answer={answerOf(q.id, level)}
            onChange={(a) => setAnswer(topic.id, level, q.id, a)}
            saved={bookmarksIn(progress, topic.id, level)[q.id]?.b}
            onSave={(b) => setSaved(topic.id, level, q.id, b)}
          />
        ))}
      </div>
      {pages > 1 && <Pager page={page} pages={pages} onGo={go} />}
    </>
  )
}

function Notes({ id }: { id: string }) {
  const note = useStudy()[id]?.n ?? ''
  const kept = useKept()
  const { user, sync } = useAccount()
  const status = !kept
    ? 'This browser could not save your note. Copy it somewhere safe before you leave.'
    : !user
      ? 'Saved in this browser only. Sign in to keep notes in your account.'
      : { saving: 'Saving…', saved: 'Saved to your account.', failed: 'Not in your account yet. Your note is safe in this browser.' }[sync]
  return (
    <section aria-labelledby="notes-title" id="notes" className="mt-8 scroll-mt-4 rounded-lg border border-line bg-surface p-4 lg:sticky lg:top-4 lg:mt-0">
      <h2 id="notes-title" className="font-semibold">Your notes</h2>
      <textarea
        aria-labelledby="notes-title"
        aria-describedby="notes-status"
        value={note}
        maxLength={NOTE_LIMIT}
        onChange={(e) => setNote(id, e.target.value)}
        placeholder="Write what you want to remember."
        className="mt-2 block h-72 w-full resize-y rounded-md border border-control bg-page px-3 py-2 placeholder:text-muted lg:h-96"
      />
      <p id="notes-status" className={`mt-2 text-sm ${!kept || (user && sync === 'failed') ? 'font-medium text-wrong' : 'text-muted'}`}>
        {note || !kept ? status : 'Notes are private and save as you type.'}
      </p>
      {note.length >= NOTE_LIMIT * 0.9 && <p className="text-sm text-muted tabular-nums">{note.length.toLocaleString('en-IN')} of {NOTE_LIMIT.toLocaleString('en-IN')} characters used</p>}
    </section>
  )
}
