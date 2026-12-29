import { useEffect } from 'react'
import { Link } from 'react-router'
import { LevelMark } from '../components/LevelMark'
import { TopicLink } from '../components/TopicLink'
import { LEVELS, LEVEL_NAME, countOf, exam, mock, paper, stages, subject, topicCount, topics, totalMarks, type Level } from '../lib/data'
import { useInsights } from '../lib/insights'
import { placeIn, resultsIn, useProgress } from '../lib/store'

const title = [exam, subject].filter(Boolean).join(' ')

export function Home() {
  const progress = useProgress()
  const due = useInsights().report.due.length
  useEffect(() => {
    document.title = `Level Up: ${title} practice`
  }, [])

  const done = (topic: string, level: Level) => Math.min(resultsIn(progress, topic, level).checked, countOf(topic, level))
  const share = (topic: string) => {
    const total = topicCount(topic)
    return total ? LEVELS.reduce((sum, l) => sum + done(topic, l), 0) / total : 0
  }
  const last = placeIn(progress)
  const lastTopic = last && countOf(last.topic, last.level) > 0 ? topics.find((t) => t.id === last.topic) : undefined

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Practise {title}, one topic at a time</h1>
          <p className="mt-3 text-lg text-muted">Pick a level, answer at your own pace, and check each answer with a full solution.</p>
        </div>
        {last && lastTopic && (
          <Link
            to={`/${last.topic}/${last.level}${last.page > 1 ? `?page=${last.page}` : ''}`}
            className="flex min-h-11 items-center rounded-md bg-brand px-5 py-2 font-semibold text-on-brand hover:opacity-90"
          >
            Continue {lastTopic.name.replace(/ \(.*/, '')}, {LEVEL_NAME[last.level]}
          </Link>
        )}
      </div>

      {due > 0 && (
        <p className="mt-6 rounded-md bg-brand-soft px-4 py-3">
          {due === 1 ? '1 sub-topic needs' : `${due} sub-topics need`} revision. <Link to="/analytics#due" className="font-semibold text-brand underline">See what to revise</Link>
        </p>
      )}

      <section aria-labelledby="paper" className="mt-10">
        <h2 id="paper" className="font-semibold">{paper}</h2>
        <p className="text-sm text-muted">
          {totalMarks} marks. Wider blocks carry more marks, and each fills up as you check answers.
        </p>
        <ul className="mt-3 flex gap-1">
          {topics.map((t, i) => (
            <li key={t.id} style={{ flex: `${t.weightage} 1 0` }} className="min-w-0">
              <a
                href={`#${t.id}`}
                title={t.name}
                aria-label={`${t.name}, ${t.weightage} marks, ${Math.round(share(t.id) * 100)}% practised`}
                className="relative flex h-16 items-center justify-center overflow-hidden rounded-sm bg-brand-soft font-bold tabular-nums hover:outline-2 hover:outline-brand"
              >
                <span className="absolute inset-x-0 bottom-0 bg-brand/35" style={{ height: `${share(t.id) * 100}%` }} />
                <span className="relative">{i + 1}</span>
              </a>
              <span aria-hidden className="mt-1 block text-center text-sm text-muted tabular-nums">{t.weightage}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mock" className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-lg border border-line bg-surface px-4 py-5 sm:px-6">
        <div>
          <h2 id="mock" className="text-lg font-semibold">Full mock test</h2>
          <p className="text-muted">A new timed paper every time: {mock.questions} questions in {mock.minutes} minutes, marked like the real one.</p>
        </div>
        <Link to="/mock-test" className="flex min-h-11 items-center rounded-md border border-control px-5 font-semibold hover:border-brand hover:bg-brand-soft">Take a mock test</Link>
      </section>

      <section aria-label="Topics" className="mt-8">
        <ol className="divide-y divide-line rounded-lg border border-line bg-surface">
          {topics.map((t, i) => (
            <li key={t.id} id={t.id} className="scroll-mt-4 gap-x-8 px-4 py-5 target:bg-brand-soft sm:px-6 lg:grid lg:grid-cols-[1fr_27rem] lg:items-center">
              <div className="relative flex gap-4">
                <span aria-hidden className="w-5 shrink-0 text-lg font-bold text-brand tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold"><TopicLink topic={t} /></h3>
                  <p className="mt-1 text-sm text-muted">
                    <span className="font-semibold text-ink">{t.weightage} marks.</span> {t.details.map((d) => d.name).join(', ')}
                  </p>
                </div>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-2 lg:mt-0">
                {LEVELS.map((l) => {
                  const total = countOf(t.id, l)
                  const label = (
                    <>
                      <span className="flex items-center gap-1.5 font-semibold">
                        <LevelMark level={l} off={!total} />
                        {LEVEL_NAME[l]}
                      </span>
                      <span className="text-sm text-muted tabular-nums">{total ? `${done(t.id, l)} of ${total} done` : 'Coming soon'}</span>
                    </>
                  )
                  const box = 'flex h-full min-h-14 flex-col justify-center rounded-md border px-2.5 py-1.5 sm:px-3'
                  return (
                    <li key={l}>
                      {total ? (
                        <Link to={`/${t.id}/${l}`} aria-label={`${t.name}, ${LEVEL_NAME[l]}, ${done(t.id, l)} of ${total} done`} className={`${box} border-control bg-surface hover:border-brand hover:bg-brand-soft`}>
                          {label}
                        </Link>
                      ) : (
                        <div className={`${box} border-dashed border-line text-muted`}>{label}</div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about" className="mt-10">
        <h2 id="about" className="text-xl font-bold">About this exam</h2>
        <ul className="mt-3 grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
          {stages.map((s) => (
            <li key={s.name} className="rounded-lg border border-line bg-surface p-4 sm:p-5">
              <h3 className="font-semibold">{s.name}</h3>
              {stages.length > 1 && <p className={`text-sm font-semibold ${s.covered ? 'text-brand' : 'text-muted'}`}>{s.covered ? 'Practise it here' : 'For information only'}</p>}
              <ul className="mt-2 list-disc space-y-1 pl-5">{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[70ch] text-sm text-muted">{mock.source}</p>
      </section>
    </>
  )
}
