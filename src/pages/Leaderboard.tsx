import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAccount } from '../lib/account'
import { NAME_LIMIT, nameProblem, rank, scoreOf, tidyName, useBoard, type Entries, type Period, type Row, type Sort } from '../lib/board'
import { exam } from '../lib/data'
import { accountsEnabled } from '../lib/firebaseConfig'
import { useProgress } from '../lib/store'

const PERIODS: { value: Period; label: string; short: string }[] = [
  { value: 7, label: 'Last 7 days', short: '7 days' },
  { value: 30, label: 'Last 30 days', short: '30 days' },
  { value: 'all', label: 'All time', short: 'All time' },
]
const SORTS: { value: Sort; label: string }[] = [
  { value: 'solved', label: 'Solved' },
  { value: 'correct', label: 'Correct' },
  { value: 'incorrect', label: 'Incorrect' },
]
const SHOWN = 100

const plain = 'min-h-11 rounded-md border border-control px-5 font-semibold hover:bg-sunken disabled:opacity-60'
const main = 'min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90 disabled:opacity-60'
const panel = 'mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6'

function NameForm({ current, onDone, onCancel }: { current?: string; onDone: () => void; onCancel?: () => void }) {
  const { loadCloud } = useAccount()
  const [name, setName] = useState(current ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const problem = nameProblem(tidyName(name))
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      const refused = await (await loadCloud()).joinBoard(name)
      if (refused) setError(refused)
      else onDone()
    } catch {
      setError('That did not work. Check your internet connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4" noValidate>
      <label htmlFor="board-name" className="font-semibold">Display name</label>
      <div className="mt-1 flex flex-wrap gap-3">
        <input
          id="board-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_LIMIT}
          autoComplete="off"
          aria-describedby="board-name-help board-name-error"
          aria-invalid={!!error}
          className="min-h-11 w-full rounded-md border border-control bg-page px-3 sm:w-72"
        />
        <button type="submit" disabled={busy} className={main}>{busy ? 'Saving…' : current ? 'Save name' : 'Join the leaderboard'}</button>
        {onCancel && <button type="button" disabled={busy} onClick={onCancel} className={plain}>Cancel</button>}
      </div>
      <p id="board-name-help" className="mt-1.5 text-sm text-muted">It can be a nickname. Every signed-in student can see it.</p>
      <p id="board-name-error" role="alert" className="mt-1 font-medium text-wrong empty:hidden">{error}</p>
    </form>
  )
}

function Membership({ name, onChange }: { name: string | null; onChange: () => void }) {
  const { loadCloud } = useAccount()
  const [step, setStep] = useState<'none' | 'rename' | 'leave'>('none')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const done = () => {
    setStep('none')
    onChange()
  }

  if (!name)
    return (
      <section aria-labelledby="join" className={panel}>
        <h2 id="join" className="text-xl font-bold">Join the leaderboard</h2>
        <p className="mt-1 max-w-[65ch] text-muted">Other students will see your display name and how many questions you solved each day, right and wrong. Your email, photo and answers stay private. You can leave at any time.</p>
        <NameForm onDone={done} />
      </section>
    )

  const leave = async () => {
    setBusy(true)
    setError('')
    try {
      await (await loadCloud()).leaveBoard()
      done()
    } catch {
      setError('You could not be removed. Check your internet connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="Your place on the leaderboard" className="mt-6 border-t border-line pt-4">
      <div className="flex flex-wrap items-center gap-x-5">
        <p>You appear as <strong>{name}</strong>.</p>
        {step === 'none' && (
          <>
            <button type="button" onClick={() => setStep('rename')} className="min-h-11 font-semibold text-brand hover:underline">Change name</button>
            <button type="button" onClick={() => setStep('leave')} className="min-h-11 font-semibold text-wrong hover:underline">Leave the leaderboard</button>
          </>
        )}
      </div>
      {step === 'rename' && <NameForm current={name} onDone={done} onCancel={() => setStep('none')} />}
      {step === 'leave' && (
        <div className="mt-2">
          <p>This removes your name and scores from the leaderboard. Your progress is not affected, and you can join again.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" autoFocus disabled={busy} onClick={() => setStep('none')} className={plain}>Stay</button>
            <button type="button" disabled={busy} onClick={leave} className="min-h-11 rounded-md bg-wrong px-5 font-semibold text-surface hover:opacity-90 disabled:opacity-60">Leave</button>
          </div>
        </div>
      )}
      <p role="alert" className="mt-2 font-medium text-wrong empty:hidden">{error}</p>
    </section>
  )
}

const cell = 'border-t border-line px-1.5 py-3 sm:px-4'
const numeric = `${cell} text-right`

function BoardRow({ row, me }: { row: Row; me: boolean }) {
  return (
    <tr className={me ? 'bg-brand-soft font-semibold' : ''} aria-current={me || undefined}>
      <td className={`${cell} pl-3 sm:pl-6`}>{row.rank || '–'}</td>
      <th scope="row" className={`${cell} text-left font-semibold [overflow-wrap:anywhere]`}>{row.name}{me && <span className="font-normal text-muted"> (you)</span>}</th>
      <td className={numeric}>{row.solved}</td>
      <td className={numeric}>{row.correct}</td>
      <td className={`${numeric} pr-3 sm:pr-4`}>{row.incorrect}</td>
      <td className={`${numeric} hidden sm:table-cell sm:pr-6`}>{row.solved ? `${Math.round(row.accuracy * 100)}%` : '–'}</td>
    </tr>
  )
}

function Board({ entries, myId }: { entries: Entries; myId?: string }) {
  const [period, setPeriod] = useState<Period>(7)
  const [sort, setSort] = useState<Sort>('correct')
  const rows = useMemo(() => rank(entries, period, sort), [entries, period, sort])
  const mine = myId && entries[myId] ? rows.find((r) => r.id === myId) : undefined
  const top = rows.slice(0, SHOWN)
  const below = mine && !top.includes(mine) ? mine : undefined
  const { label } = PERIODS.find((p) => p.value === period)!

  return (
    <section aria-label="Scores" className="mt-6">
      <div role="group" aria-label="Period" className="inline-flex rounded-lg border border-line bg-sunken p-1">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            type="button"
            aria-pressed={p.value === period}
            onClick={() => setPeriod(p.value)}
            className={`min-h-11 rounded-md px-3 font-semibold whitespace-nowrap sm:px-4 ${p.value === period ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            <span className="hidden min-[360px]:inline">{p.label}</span><span className="min-[360px]:hidden">{p.short}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full text-sm tabular-nums sm:text-base">
          <caption className="sr-only">{exam} leaderboard, {label}, sorted by {sort}. Choose a column name to sort.</caption>
          <thead className="bg-sunken text-sm text-muted">
            <tr>
              <th scope="col" className="w-10 px-1.5 py-2 pl-3 text-left font-semibold sm:w-20 sm:px-4 sm:pl-6"><span className="sm:hidden">#</span><span className="hidden sm:inline">Rank</span></th>
              <th scope="col" className="px-1.5 py-2 text-left font-semibold sm:px-4">Name</th>
              {SORTS.map((s) => (
                <th key={s.value} scope="col" aria-sort={s.value === sort ? 'descending' : undefined} className="p-0 text-right font-semibold sm:w-32">
                  <button type="button" onClick={() => setSort(s.value)} className={`min-h-11 w-full px-1.5 text-right whitespace-nowrap hover:text-brand hover:underline sm:px-4 ${s.value === sort ? 'font-bold text-ink' : ''}`}>
                    {s.label}<span aria-hidden className={s.value === sort ? '' : 'hidden sm:invisible sm:inline'}> ↓</span>
                  </button>
                </th>
              ))}
              <th scope="col" className="hidden px-4 py-2 text-right font-semibold sm:table-cell sm:w-32 sm:pr-6">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {top.map((r) => <BoardRow key={r.id} row={r} me={r.id === myId} />)}
            {!top.length && <tr><td colSpan={6} className="border-t border-line px-4 py-6 text-center text-muted">Nobody has joined yet. You could be the first.</td></tr>}
            {below && (
              <>
                {top.length > 0 && <tr aria-hidden><td colSpan={6} className="border-t border-line py-1 text-center text-muted">…</td></tr>}
                <BoardRow row={below} me />
              </>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">Only your first attempt at each question counts, and mock tests are not included. Other students’ scores can be a few minutes old.</p>
    </section>
  )
}

export function Leaderboard() {
  const { status, loadCloud } = useAccount()
  const { owner, name } = useBoard()
  const progress = useProgress()
  const [entries, setEntries] = useState<Entries | null>(null)
  const [failed, setFailed] = useState(false)
  const unknown = name === undefined // Also happens when the student left on another device.
  useEffect(() => {
    document.title = 'Leaderboard | Level Up'
  }, [])

  const load = useCallback(() => {
    setFailed(false)
    loadCloud()
      .then((cloud) => cloud.loadBoard())
      .then(setEntries, () => setFailed(true))
  }, [loadCloud])
  useEffect(() => {
    if (status !== 'signed-in') return
    load()
    const back = () => {
      if (document.visibilityState === 'visible') load()
    }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [status, load, unknown])

  // The student's own row is counted here, so it is always up to date.
  const shown = useMemo(() => {
    if (!entries || !owner) return entries
    const { [owner]: _, ...others } = entries
    return name ? { ...others, [owner]: { n: name, ...scoreOf(progress) } } : others
  }, [entries, owner, name, progress])

  return (
    <>
      <h1 className="text-3xl font-bold">Leaderboard</h1>
      <p className="mt-2 text-muted">See how your {exam} practice compares with other students.</p>
      {status === 'guest' ? (
        <div className={panel}>
          <p className="font-semibold">Sign in to see the leaderboard.</p>
          <p className="text-muted">You will not appear on it unless you choose to join.</p>
          {(accountsEnabled || import.meta.env.DEV) && <Link to="/sign-in" state={{ from: '/leaderboard' }} className="mt-4 inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90">Sign in</Link>}
        </div>
      ) : failed && !entries ? (
        <div role="alert" className={panel}>
          <p className="font-semibold">The leaderboard could not be loaded.</p>
          <p className="text-muted">Check your internet connection and try again.</p>
          <button type="button" onClick={load} className={`mt-4 ${main}`}>Try again</button>
        </div>
      ) : status === 'loading' || !shown || unknown ? (
        <p role="status" className="mt-6 text-muted">Loading the leaderboard…</p>
      ) : (
        <>
          {!name && <Membership name={null} onChange={load} />}
          <Board entries={shown} myId={name ? owner : undefined} />
          {name && <Membership name={name} onChange={load} />}
        </>
      )}
    </>
  )
}
