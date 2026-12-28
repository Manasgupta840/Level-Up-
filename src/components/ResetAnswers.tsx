import { useRef, useState } from 'react'
import type { Level } from '../lib/data'
import { clearAnswers } from '../lib/store'

export type Answered = { topic: string; level: Level; id: string; /** Checked and wrong. */ wrong: boolean }

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Clears many answers at once, so the questions can be solved again. Asks first. */
export function ResetAnswers({ answered, from, onReset }: { answered: Answered[]; /** Where the questions are, such as "Hashing". */ from: string; onReset?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [onlyWrong, setOnlyWrong] = useState(false)
  if (!answered.length) return null
  const wrong = answered.filter((a) => a.wrong)
  const chosen = onlyWrong && wrong.length ? wrong : answered
  return (
    <>
      <button type="button" onClick={() => { setOnlyWrong(false); dialog.current?.showModal() }} className="flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-control bg-surface px-4 font-semibold hover:border-brand hover:bg-brand-soft">
        <svg aria-hidden viewBox="0 0 20 20" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 10a6.5 6.5 0 1 0 2-4.7M3.5 2.5v4h4" />
        </svg>
        Reset answers
      </button>
      <dialog ref={dialog} aria-labelledby="reset-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-6 text-ink backdrop:bg-black/50">
        <h2 id="reset-title" className="text-xl font-bold">Reset {plural(chosen.length, 'answer')}?</h2>
        <p className="mt-2">Your answers in {from} will be cleared, so you can solve the questions again. This cannot be undone.</p>
        <p className="mt-2 text-sm text-muted">Your earlier results still count in Analytics and on the leaderboard. Saved questions and notes stay.</p>
        {wrong.length > 0 && wrong.length < answered.length && (
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 font-medium">
            <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="size-5 accent-brand" />
            Reset only the {plural(wrong.length, 'wrong answer')}
          </label>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="min-h-11 rounded-md border border-control px-4 font-semibold hover:bg-sunken">Keep them</button>
          <button type="button" onClick={() => { dialog.current?.close(); clearAnswers(chosen); onReset?.() }} className="min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90">Reset</button>
        </div>
      </dialog>
    </>
  )
}
