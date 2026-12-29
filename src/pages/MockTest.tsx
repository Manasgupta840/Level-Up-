import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LevelMark } from '../components/LevelMark'
import { LEVELS, LEVEL_NAME, exam, mock as pattern, paper, topics } from '../lib/data'
import { duration, marksText } from '../lib/format'
import { KEEP, createMock, included, isOver, paperSize, scoreOf, timeUsed, topicPapers, useMocks, waiting } from '../lib/mocks'

const primary = 'flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90 disabled:opacity-60'
const listed = (names: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(names)

export function MockTest() {
  const mocks = useMocks()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'idle' | 'making' | 'failed'>('idle')
  const [topic, setTopic] = useState(topicPapers[0]?.id ?? '')
  useEffect(() => {
    document.title = 'Mock test | Level Up'
  }, [])

  const running = mocks.find((m) => !isOver(m))
  const past = mocks.filter(isOver)
  const nameOf = (id?: string) => topics.find((t) => t.id === id)?.name
  const start = async (topic?: string) => {
    setStatus('making')
    try {
      const { id } = await createMock(topic)
      navigate(`/mock-test/${id}`)
    } catch {
      setStatus('failed')
    }
  }
  const max = paperSize * pattern.marks
  const facts = [
    ['Questions', paperSize],
    ['Marks', max],
    ['Time', `${pattern.minutes} min`],
    ['Cut-off', `${max * pattern.cutoff} marks`],
  ]

  return (
    <>
      <h1 className="text-3xl font-bold">Mock test</h1>
      <p className="mt-2 text-lg text-muted">{exam}, {paper}. Every paper is put together fresh from the question bank.</p>

      <section aria-label="Start a paper" className="mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {facts.map(([name, value]) => (
            <div key={name} className="flex flex-col-reverse">
              <dt className="text-sm text-muted">{name}</dt>
              <dd className="text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-5 max-w-[70ch] list-disc space-y-1 pl-5">
          <li>A right answer earns {pattern.marks} {pattern.marks === 1 ? 'mark' : 'marks'}. A wrong answer loses {pattern.marks * pattern.penalty}. A question left blank costs nothing.</li>
          <li>The clock keeps running if you close the page. When it reaches zero, your paper is submitted for you.</li>
          {pattern.sections && <li>Questions come section by section, as in the real paper. You can answer the sections in any order.</li>}
          <li>You can move between questions, change answers and mark questions for review. Solutions appear after you submit.</li>
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {running && <Link to={`/mock-test/${running.id}`} className={primary}>Continue your {running.topic ? 'topic paper' : 'paper'}</Link>}
          <button
            type="button"
            disabled={status === 'making'}
            onClick={() => start()}
            className={running ? 'min-h-11 rounded-md px-3 font-semibold text-brand hover:bg-brand-soft' : primary}
          >
            {status === 'making' ? 'Making your paper…' : running ? 'Submit it and start a new full paper' : 'Start a full paper'}
          </button>
        </div>
        {status === 'failed' && <p role="alert" className="mt-3 text-wrong">The paper could not be made. Check your internet connection and try again.</p>}
      </section>

      <section aria-labelledby="one-topic" className="mt-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 id="one-topic" className="text-xl font-bold">Test one topic</h2>
        <p className="mt-1 text-muted">{pattern.topic.questions} questions in {pattern.topic.minutes} minutes, at the same speed and with the same marking as the full paper. The {pattern.cutoff * 100}% cut-off here is only a guide.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="min-h-11 max-w-full min-w-0 rounded-md border border-control bg-surface px-3">
            {topicPapers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button type="button" disabled={status === 'making'} onClick={() => start(topic)} className="min-h-11 rounded-md border border-control px-5 font-semibold hover:border-brand hover:bg-brand-soft disabled:opacity-60">
            {running ? 'Submit your open paper and start this' : 'Start topic paper'}
          </button>
        </div>
      </section>

      <section aria-labelledby="inside" className="mt-8">
        <h2 id="inside" className="text-xl font-bold">What is in a full paper</h2>
        <div className="mt-3 grid gap-x-10 gap-y-5 sm:grid-cols-2">
          <ul className="divide-y divide-line border-y border-line">
            {included.map(({ topic, questions }) => (
              <li key={topic.id} className="flex justify-between gap-4 py-2"><span>{topic.name}</span><span className="font-semibold tabular-nums">{questions}</span></li>
            ))}
          </ul>
          <ul className="self-start divide-y divide-line border-y border-line">
            {LEVELS.map((l) => (
              <li key={l} className="flex justify-between gap-4 py-2"><span className="flex items-center gap-1.5"><LevelMark level={l} />{LEVEL_NAME[l]}</span><span className="font-semibold tabular-nums">{pattern.mix[l]}</span></li>
            ))}
          </ul>
        </div>
        <div className="mt-3 max-w-[70ch] space-y-2 text-sm text-muted">
          {waiting.length > 0 && <p>{listed(waiting.map((t) => t.name))} will join when they have enough questions. Until then, the topics above share their marks.</p>}
          <p>{pattern.source}</p>
        </div>
      </section>

      <section aria-labelledby="past" className="mt-8">
        <h2 id="past" className="text-xl font-bold">Your papers</h2>
        {past.length ? (
          <>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
              {past.map((m) => {
                const r = scoreOf(m)
                const passed = r.score >= r.max * m.cutoff
                return (
                  <li key={m.id}>
                    <Link to={`/mock-test/${m.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 hover:bg-brand-soft sm:px-6">
                      <span>
                        <span className="block font-semibold">{nameOf(m.topic) ?? 'Full paper'}</span>
                        <span className="block text-sm text-muted">{new Date(m.started).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        <span className="text-sm text-muted tabular-nums">{r.correct} correct, {r.wrong} wrong, {r.blank} blank, {duration(timeUsed(m))}</span>
                      </span>
                      <span className="text-right">
                        <span className="block text-lg font-bold tabular-nums">{marksText(r.score)} / {r.max}</span>
                        <span className={`text-sm font-semibold ${passed ? 'text-correct' : 'text-wrong'}`}>{passed ? 'Cut-off cleared' : 'Below cut-off'}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 text-sm text-muted">Mock papers are saved only in this browser. The latest {KEEP} full papers and {KEEP} topic papers are kept.</p>
          </>
        ) : (
          <p className="mt-1 text-muted">Your scores and solutions will be listed here after your first paper.</p>
        )}
      </section>
    </>
  )
}
