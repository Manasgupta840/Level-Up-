import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { AskAiButton } from '../components/AskAiButton'
import { BesideAi, useAskAi } from '../components/BesideAi'
import { LevelMark } from '../components/LevelMark'
import { Notes } from '../components/Notes'
import { Pager } from '../components/Pager'
import { QuestionCard } from '../components/QuestionCard'
import { ResetAnswers } from '../components/ResetAnswers'
import { InlineText, RichText } from '../components/RichText'
import { sectionOf } from '../lib/aiContext'
import { LEVELS, LEVEL_NAME, loadArticle, loadQuestions, minutesOf, questionIds, topics, type Detail, type Level, type Question, type Topic } from '../lib/data'
import { answersIn, bookmarksIn, setAnswer, setSaved, useProgress } from '../lib/store'
import { setRead, studyKey, useStudy } from '../lib/study'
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
  const key = studyKey(topic.id, detail.id)

  useEffect(() => {
    document.title = `${detail.name} | Level Up`
  }, [detail])

  const tab = (on: boolean) => `flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-semibold ${on ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink'}`
  const step = 'inline-flex min-h-11 items-center font-medium text-brand hover:underline'
  return (
    <div className="mx-auto max-w-4xl">
      <Link to={`/study#${topic.id}`} className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">Study: {topic.name}</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">{detail.name}</h1>

      <nav aria-label="Sections" className="mt-5 flex gap-1 rounded-lg bg-sunken p-1 sm:inline-flex">
        <Link to="?" replace aria-current={practice ? undefined : 'page'} className={`flex-1 ${tab(!practice)}`}>
          Read {minutes && <span className="text-sm font-normal whitespace-nowrap text-muted">{minutes} min</span>}
        </Link>
        <Link to="?tab=practice" replace aria-current={practice ? 'page' : undefined} className={`flex-1 ${tab(practice)}`}>
          Practice <span className="text-sm font-normal text-muted tabular-nums">{total}</span>
        </Link>
      </nav>

      <Notes id={key} />
      <div className="mt-6">
        <BesideAi article={key}>
          {practice ? <PracticePart topic={topic} detail={detail} /> : <ArticlePart topic={topic} detail={detail} total={total} />}
          <nav aria-label="Other sub-topics" className="mt-8 flex flex-wrap justify-between gap-x-6 border-t border-line pt-4">
            {previous ? <Link to={`/study/${topic.id}/${previous.id}`} className={step}>Previous: {previous.name}</Link> : <span />}
            {next && <Link to={`/study/${topic.id}/${next.id}`} className={step}>Next: {next.name}</Link>}
          </nav>
        </BesideAi>
      </div>
    </div>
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

function ArticlePart({ topic, detail, total }: { topic: Topic; detail: Detail; total: number }) {
  const askAi = useAskAi()
  const [text, setText] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const key = studyKey(topic.id, detail.id)
  const read = useStudy()[key]?.r ?? false
  const body = useRef<HTMLDivElement>(null)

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

  useStudyTimer('read', key, !!text)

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
      <button type="button" aria-label={`Explain ${title} with AI`} onClick={() => askAi?.({ passage: { title, text: sectionOf(text, line) }, explain: true })} className="-my-2 min-h-11 shrink-0 rounded-md px-3 text-base font-medium text-brand select-none hover:bg-brand-soft">
        Explain
      </button>
    )
  }
  return (
    <article className="rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div ref={body} className="max-w-[70ch] text-lg"><RichText text={text} article headingAction={askAi ? explain : undefined} /></div>
      {askAi && <AskAiButton within={body} onAsk={(passage) => askAi({ passage, explain: false })} />}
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
