import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { LEVELS, minutesOf, questionIds, topics, type Topic } from '../lib/data'
import { answersIn, useProgress, type State } from '../lib/store'
import { studyKey, useStudy, type Entry } from '../lib/study'

/** How many of a sub-topic's questions are checked, across all three levels. */
function practised(progress: State, topic: string, detail: string) {
  const ids = questionIds(topic, detail)
  let done = 0
  let total = 0
  for (const l of LEVELS) {
    const answers = answersIn(progress, topic, l)
    total += ids[l].length
    done += ids[l].filter((id) => answers[id]?.c).length
  }
  return { done, total }
}

/** Reading and practice count for half each, because there are far more questions than articles. */
function completion(list: Topic[], progress: State, study: Record<string, Entry>) {
  const sum = { read: 0, articles: 0, done: 0, questions: 0 }
  for (const t of list)
    for (const d of t.details) {
      const { done, total } = practised(progress, t.id, d.id)
      sum.done += done
      sum.questions += total
      if (!minutesOf(t.id, d.id)) continue
      sum.articles++
      if (study[studyKey(t.id, d.id)]?.r) sum.read++
    }
  const parts = [[sum.read, sum.articles], [sum.done, sum.questions]].filter(([, of]) => of).map(([n, of]) => n / of)
  const share = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0
  // Never shows 0% once started, or 100% before the end.
  const percent = share === 0 || share === 1 ? share * 100 : Math.min(99, Math.max(1, Math.round(share * 100)))
  return { ...sum, percent }
}

function Bar({ percent, label, className }: { percent: number; label: string; className: string }) {
  return (
    <span role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className={`block overflow-hidden rounded-full bg-sunken ${className}`}>
      <span className="block h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
    </span>
  )
}

const number = (n: number) => n.toLocaleString('en-IN')
const cell = 'border-t border-line px-2 py-1 align-middle sm:px-4'
const link = 'inline-flex min-h-11 items-center font-medium whitespace-nowrap text-brand hover:underline'

function TopicTable({ topic, open }: { topic: Topic; open: boolean }) {
  const progress = useProgress()
  const study = useStudy()
  const { percent, read, articles } = completion([topic], progress, study)

  return (
    <details id={topic.id} open={open} className="group scroll-mt-4 rounded-lg border border-line bg-surface">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 text-brand group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 4.5 13 10l-5.5 5.5" />
        </svg>
        <h2 className="flex-1 text-lg font-semibold">{topic.name}</h2>
        <span className="w-24 shrink-0 text-right text-sm text-muted tabular-nums sm:w-44">
          <span className="flex justify-between gap-2">
            <span className="hidden sm:inline">{read} of {articles} read</span>
            <span className="ml-auto font-semibold text-ink">{percent}%</span>
          </span>
          <Bar percent={percent} label={`${topic.name} completed`} className="mt-1 h-1.5" />
        </span>
      </summary>
      <table className="w-full text-left text-sm tabular-nums sm:text-base">
        <thead className="text-sm text-muted">
          <tr className="border-t border-line bg-sunken">
            <th scope="col" className="px-2 py-2 pl-4 font-semibold sm:px-4 sm:pl-6">Sub-topic</th>
            <th scope="col" className="px-2 py-2 font-semibold sm:w-36 sm:px-4">Read</th>
            <th scope="col" className="px-2 py-2 font-semibold sm:w-44 sm:px-4">Practice</th>
            <th scope="col" className="px-2 py-2 font-semibold sm:w-28 sm:px-4">Notes</th>
          </tr>
        </thead>
        <tbody>
          {topic.details.map((d) => {
            const to = `/study/${topic.id}/${d.id}`
            const minutes = minutesOf(topic.id, d.id)
            const entry = study[studyKey(topic.id, d.id)]
            const { done, total } = practised(progress, topic.id, d.id)
            return (
              <tr key={d.id} className="hover:bg-page">
                <th scope="row" className={`${cell} pl-4 font-semibold sm:pl-6`}>
                  <Link to={to} className="flex min-h-11 items-center hover:text-brand hover:underline">{d.name}</Link>
                </th>
                <td className={cell}>
                  {minutes ? (
                    <Link to={to} aria-label={`Read ${d.name}, ${minutes} minutes${entry?.r ? ', already read' : ''}`} className={link}>
                      {entry?.r ? '✓ Read' : `${minutes} min`}
                    </Link>
                  ) : (
                    <span className="text-muted">Soon</span>
                  )}
                </td>
                <td className={cell}>
                  {total ? (
                    <Link to={`${to}?tab=practice`} aria-label={`Practise ${d.name}, ${done} of ${total} done`} className={link}>
                      {done} of {total}<span className="hidden sm:inline">&nbsp;done</span>
                    </Link>
                  ) : (
                    <span className="text-muted">Soon</span>
                  )}
                </td>
                <td className={cell}>
                  <Link to={`${to}#notes`} aria-label={`${entry?.n ? 'Open your note' : 'Add a note'} on ${d.name}`} className={link}>{entry?.n ? 'Open' : 'Add'}</Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </details>
  )
}

export function Study() {
  const { hash } = useLocation()
  const all = completion(topics, useProgress(), useStudy())
  const target = topics.find((t) => `#${t.id}` === hash)
  useEffect(() => {
    document.title = 'Study | Level Up'
  }, [])
  useEffect(() => {
    if (target) document.getElementById(target.id)?.scrollIntoView({ behavior: 'instant' })
  }, [target])

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 className="text-3xl font-bold">Study by topic</h1>
          <p className="mt-2 max-w-[48ch] text-muted">Open a topic, then read its article, practise its questions and keep your own notes.</p>
        </div>
        <section aria-label="Your progress" className="w-full tabular-nums sm:w-80">
          <p className="flex items-baseline justify-between">
            <span className="font-semibold">Completed</span>
            <span className="text-2xl font-bold">{all.percent}%</span>
          </p>
          <Bar percent={all.percent} label="Whole syllabus completed" className="mt-1 h-3" />
          <p className="mt-2 text-sm text-muted">{number(all.read)} of {number(all.articles)} articles read, {number(all.done)} of {number(all.questions)} questions done</p>
        </section>
      </div>
      <div className="mt-6 space-y-3">
        {topics.map((t, i) => <TopicTable key={t.id} topic={t} open={target ? t === target : i === 0} />)}
      </div>
    </>
  )
}
