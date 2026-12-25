import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { LEVELS, minutesOf, questionIds, topics, type Topic } from '../lib/data'
import { answersIn, useProgress, type State } from '../lib/store'
import { studyKey, useStudy } from '../lib/study'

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

const cell = 'border-t border-line px-2 py-1 align-middle sm:px-4'
const link = 'inline-flex min-h-11 items-center font-medium whitespace-nowrap text-brand hover:underline'

function TopicTable({ topic, open }: { topic: Topic; open: boolean }) {
  const progress = useProgress()
  const study = useStudy()
  const written = topic.details.filter((d) => minutesOf(topic.id, d.id))
  const read = written.filter((d) => study[studyKey(topic.id, d.id)]?.r).length

  return (
    <details id={topic.id} open={open} className="group scroll-mt-4 rounded-lg border border-line bg-surface">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 text-brand group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 4.5 13 10l-5.5 5.5" />
        </svg>
        <h2 className="flex-1 text-lg font-semibold">{topic.name}</h2>
        <span className="shrink-0 text-right text-sm text-muted tabular-nums">
          {written.length ? `${read} of ${written.length} read` : 'Articles coming soon'}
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
  const target = topics.find((t) => `#${t.id}` === hash)
  useEffect(() => {
    document.title = 'Study | Level Up'
  }, [])
  useEffect(() => {
    if (target) document.getElementById(target.id)?.scrollIntoView({ behavior: 'instant' })
  }, [target])

  return (
    <>
      <h1 className="text-3xl font-bold">Study by topic</h1>
      <p className="mt-2 max-w-[70ch] text-muted">Open a topic, then read its article, practise its questions and keep your own notes.</p>
      <div className="mt-6 space-y-3">
        {topics.map((t, i) => <TopicTable key={t.id} topic={t} open={target ? t === target : i === 0} />)}
      </div>
    </>
  )
}
