import { useEffect } from 'react'
import { Link } from 'react-router'
import { LevelMark } from '../components/LevelMark'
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
  const total = topics.reduce((n, t) => n + topicCount(t.id), 0)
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
          <p className="mt-4 text-xl">
            You have checked <strong className="tabular-nums">{checked}</strong> of {Math.max(total, checked)} questions and got <strong className="tabular-nums">{percent(correct, checked)}</strong> right.
          </p>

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
              <p className="mt-1 text-muted">Topics appear here once you have checked at least {ENOUGH} questions and got under {WEAK_BELOW * 100}% right.</p>
            )}
          </section>

          <section aria-labelledby="by-topic" className="mt-8">
            <h2 id="by-topic" className="text-xl font-bold">By topic</h2>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
              {rows.map(({ topic, levels, checked, correct }) => (
                <li key={topic.id} className="px-4 py-4 sm:px-6 lg:grid lg:grid-cols-[1fr_30rem] lg:items-center lg:gap-8">
                  <div>
                    <h3 className="font-semibold">{topic.name}</h3>
                    <p className="text-sm text-muted tabular-nums">{checked ? `${percent(correct, checked)} right, ${checked} checked` : 'Not started'}</p>
                  </div>
                  <ul className="mt-3 grid grid-cols-3 gap-3 text-sm lg:mt-0">
                    {levels.map((l) => (
                      <li key={l.level}>
                        <span className="flex items-center gap-1.5 font-semibold"><LevelMark level={l.level} off={!l.total} />{LEVEL_NAME[l.level]}</span>
                        <span aria-hidden className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-sunken">
                          <span className="bg-correct" style={{ width: `${(l.correct / Math.max(l.total, l.checked, 1)) * 100}%` }} />
                          <span className="bg-wrong" style={{ width: `${((l.checked - l.correct) / Math.max(l.total, l.checked, 1)) * 100}%` }} />
                        </span>
                        <span className="mt-1 block text-muted tabular-nums">
                          {l.checked ? `${l.correct} of ${l.checked} right` : l.total ? 'Not started' : 'Coming soon'}
                        </span>
                      </li>
                    ))}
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
