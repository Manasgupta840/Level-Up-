import { useEffect } from 'react'
import { Link } from 'react-router'
import { ProgressRing, ResultBar } from '../components/ProgressChart'
import { LevelMark } from '../components/LevelMark'
import { TopicLink } from '../components/TopicLink'
import { useAccount } from '../lib/account'
import { LEVELS, LEVEL_NAME, countOf, topicCount, topics } from '../lib/data'
import { accountsEnabled } from '../lib/firebaseConfig'
import { resultsIn, useProgress } from '../lib/store'

const ENOUGH = 5 // Fewer answers than this say little about a topic.
const WEAK_BELOW = 0.7
const percent = (correct: number, checked: number) => `${Math.round((correct / checked) * 100)}%`

export function Progress() {
  const progress = useProgress()
  const { status } = useAccount()
  useEffect(() => {
    document.title = 'My progress | Level Up'
  }, [])

  const rows = topics.map((t) => {
    const levels = LEVELS.map((l) => ({ level: l, total: countOf(t.id, l), ...resultsIn(progress, t.id, l) }))
    return {
      topic: t,
      levels,
      checked: levels.reduce((n, l) => n + l.checked, 0),
      correct: levels.reduce((n, l) => n + l.correct, 0),
    }
  })
  const checked = rows.reduce((n, r) => n + r.checked, 0)
  const correct = rows.reduce((n, r) => n + r.correct, 0)
  // Questions can be removed later, so a total is never smaller than what was attempted.
  const byLevel = LEVELS.map((level, i) => {
    const sum = (pick: (l: (typeof rows)[number]['levels'][number]) => number) => rows.reduce((n, r) => n + pick(r.levels[i]), 0)
    return { level, checked: sum((l) => l.checked), correct: sum((l) => l.correct), total: sum((l) => Math.max(l.total, l.checked)) }
  })
  const all = byLevel.reduce((n, l) => n + l.total, 0)
  // A level's overall bar opens the first topic that still has questions left at that level.
  const nextAt = (i: number) => {
    const open = rows.filter((r) => r.levels[i].total > 0)
    return (open.find((r) => r.levels[i].checked < r.levels[i].total) ?? open[0])?.topic
  }
  const weak = rows
    .filter((r) => r.checked >= ENOUGH && r.correct / r.checked < WEAK_BELOW)
    .sort((a, b) => a.correct / a.checked - b.correct / b.checked)
    .slice(0, 3)

  return (
    <>
      <h1 className="text-3xl font-bold">My progress</h1>
      {accountsEnabled && status === 'guest' && (
        <p className="mt-3 rounded-md bg-brand-soft px-4 py-3">
          This progress is saved only in this browser. <Link to="/sign-in" state={{ from: '/progress' }} className="font-semibold text-brand underline">Sign in</Link> to keep it on every device.
        </p>
      )}

      {!checked ? (
        <div className="mt-8 rounded-lg border border-dashed border-control p-6">
          <p className="font-semibold">No answers checked yet.</p>
          <p className="text-muted">Check your first answer and your results will appear here.</p>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand">Choose a topic</Link>
        </div>
      ) : (
        <>
          <section aria-label="Overall progress" className="mt-6 grid gap-8 rounded-lg border border-line bg-surface p-5 sm:p-6 lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:justify-start">
              <ProgressRing correct={correct} wrong={checked - correct} total={all} />
              <div>
                <p className="text-lg"><strong className="text-2xl">{percent(correct, checked)}</strong> of your answers are right</p>
                <dl className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-1.5">
                  {[
                    { name: 'Correct', count: correct, swatch: 'bg-fill-correct' },
                    { name: 'Wrong', count: checked - correct, swatch: 'bg-fill-wrong' },
                    { name: 'Not attempted', count: all - checked, swatch: 'bg-sunken border border-control' },
                  ].map((p) => (
                    <div key={p.name} className="contents">
                      <span aria-hidden className={`size-3 rounded-sm ${p.swatch}`} />
                      <dt className="text-muted">{p.name}</dt>
                      <dd className="text-right font-semibold tabular-nums">{p.count}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <ul className="space-y-4">
              {byLevel.map((l, i) => {
                const next = nextAt(i)
                const row = (
                  <>
                    <span className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 font-semibold group-hover:text-brand group-hover:underline"><LevelMark level={l.level} />{LEVEL_NAME[l.level]}</span>
                      <span className="text-sm text-muted tabular-nums">{l.checked} of {l.total} attempted{l.checked > 0 && `, ${l.correct} right`}</span>
                    </span>
                    <ResultBar correct={l.correct} wrong={l.checked - l.correct} total={l.total} className="h-3" />
                  </>
                )
                return (
                  <li key={l.level}>
                    {next ? <Link to={`/${next.id}/${l.level}`} title={`Practise ${next.name}, ${LEVEL_NAME[l.level]}`} className="group -m-2 block rounded-md p-2 hover:bg-brand-soft">{row}</Link> : row}
                  </li>
                )
              })}
            </ul>
          </section>

          <section aria-labelledby="revise" className="mt-8">
            <h2 id="revise" className="text-xl font-bold">Revise next</h2>
            {weak.length ? (
              <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                {weak.map(({ topic, checked, correct }) => (
                  <li key={topic.id}>
                    <Link to={`/${topic.id}`} className="block h-full rounded-lg border border-control bg-surface p-4 hover:border-brand hover:bg-brand-soft">
                      <span className="block font-semibold">{topic.name}</span>
                      <span className="text-sm text-muted tabular-nums">{percent(correct, checked)} right in {checked} questions</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted">Topics appear here once you have attempted at least {ENOUGH} questions and got under {WEAK_BELOW * 100}% right.</p>
            )}
          </section>

          <section aria-labelledby="by-topic" className="mt-8">
            <h2 id="by-topic" className="text-xl font-bold">By topic</h2>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
              {rows.map(({ topic, levels, checked, correct }) => (
                <li key={topic.id} className="px-4 py-4 sm:px-6 lg:grid lg:grid-cols-[1fr_30rem] lg:items-center lg:gap-8">
                  <div className="relative">
                    <h3 className="font-semibold"><TopicLink topic={topic} /></h3>
                    <p className="text-sm text-muted tabular-nums">{checked ? `${checked} of ${Math.max(topicCount(topic.id), checked)} attempted, ${percent(correct, checked)} right` : 'Not started'}</p>
                  </div>
                  <ul className="mt-3 grid grid-cols-3 gap-3 text-sm lg:mt-0">
                    {levels.map((l) => {
                      const summary = l.checked ? `${l.checked} of ${Math.max(l.total, l.checked)}, ${l.correct} right` : l.total ? `0 of ${l.total}` : 'Coming soon'
                      const cell = (
                        <>
                          <span className="flex items-center gap-1.5 font-semibold group-hover:text-brand group-hover:underline"><LevelMark level={l.level} off={!l.total} />{LEVEL_NAME[l.level]}</span>
                          <ResultBar correct={l.correct} wrong={l.checked - l.correct} total={Math.max(l.total, l.checked)} className="mt-1.5 h-2" />
                          <span className="mt-1 block text-muted tabular-nums">{summary}</span>
                        </>
                      )
                      return (
                        <li key={l.level}>
                          {l.total ? <Link to={`/${topic.id}/${l.level}`} aria-label={`${topic.name}, ${LEVEL_NAME[l.level]}, ${summary}`} className="group -m-1.5 block rounded-md p-1.5 hover:bg-brand-soft">{cell}</Link> : cell}
                        </li>
                      )
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  )
}
