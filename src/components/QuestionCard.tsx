import { InlineText, RichText } from './RichText'
import type { Question } from '../lib/data'
import type { Answer } from '../lib/store'

const LETTERS = 'ABCDEFGH'

/** Diagrams sit on white in both themes, because most are drawn in black. */
function Figure({ src, alt }: { src: string; alt?: string }) {
  return <img src={src} alt={alt ?? 'Diagram for this question'} loading="lazy" className="h-auto max-w-full rounded-md border border-line bg-white p-2" />
}

type Props = {
  q: Question
  number: number
  answer?: Pick<Answer, 's' | 'c'>
  onChange?: (a: { s: number; c: boolean; r: boolean } | null) => void
  /** exam: no checking and no hints. review: results only, nothing can be changed. */
  mode?: 'practice' | 'exam' | 'review'
}

export function QuestionCard({ q, number, answer, onChange, mode = 'practice' }: Props) {
  const checked = answer?.c ?? false
  const right = checked && answer?.s === q.answer
  const blank = checked && answer?.s === -1

  return (
    <article id={`q${number}`} tabIndex={-1} aria-labelledby={`q${number}-title`} className="scroll-mt-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id={`q${number}-title`} className="font-bold text-brand">Question {number}</h2>
        {q.detail && mode !== 'exam' && <span className="text-sm text-muted">{q.detail}</span>}
      </div>
      <div id={`q${number}-text`} className="mt-2 max-w-[70ch] space-y-4 text-lg">
        <RichText text={q.question} />
        {q.image && <Figure src={q.image} alt={q.imageAlt} />}
      </div>

      <fieldset disabled={checked} aria-labelledby={`q${number}-text`} className="mt-4 grid gap-2">
        {q.options.map((o, i) => {
          const selected = answer?.s === i
          const isAnswer = checked && i === q.answer
          const isMistake = checked && selected && !isAnswer
          const box = isAnswer
            ? 'border-correct bg-correct-soft'
            : isMistake
              ? 'border-wrong bg-wrong-soft'
              : selected
                ? 'border-brand bg-brand-soft'
                : `border-line ${checked ? '' : 'hover:border-control hover:bg-page'}`
          const bubble = isAnswer
            ? 'border-correct bg-correct text-surface'
            : isMistake
              ? 'border-wrong bg-wrong text-surface'
              : selected
                ? 'border-brand bg-brand text-on-brand'
                : 'border-control text-muted'
          return (
            <label key={i} className={`flex min-h-12 items-center gap-3 rounded-md border px-3 py-2 has-focus-visible:outline-3 has-focus-visible:outline-brand ${checked ? '' : 'cursor-pointer'} ${box}`}>
              <input type="radio" name={q.id} checked={selected} onChange={() => onChange?.({ s: i, c: false, r: false })} className="sr-only" />
              <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${bubble}`}>{LETTERS[i]}</span>
              <span className="min-w-0 flex-1 space-y-2">
                {o.text && <span className="block"><InlineText text={o.text} /></span>}
                {o.image && <Figure src={o.image} alt={o.text ? '' : `Option ${LETTERS[i]}`} />}
              </span>
              {isAnswer && <span className="shrink-0 text-sm font-semibold text-correct">Correct answer</span>}
              {isMistake && <span className="shrink-0 text-sm font-semibold text-wrong">Your answer</span>}
            </label>
          )
        })}
      </fieldset>

      {mode === 'practice' && !checked && (
        <button
          type="button"
          disabled={!answer}
          onClick={() => answer && onChange?.({ s: answer.s, c: true, r: answer.s === q.answer })}
          className="mt-4 min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90 disabled:cursor-not-allowed disabled:bg-sunken disabled:text-muted disabled:opacity-100"
        >
          Check answer
        </button>
      )}

      <div aria-live={mode === 'practice' ? 'polite' : undefined}>
        {checked && (
          <div className="mt-5 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-lg font-bold ${right ? 'text-correct' : blank ? 'text-muted' : 'text-wrong'}`}>
                <span aria-hidden>{right ? '✓' : blank ? '–' : '✗'}</span> {right ? 'Correct' : `${blank ? 'Not answered' : 'Not quite'}. The answer is ${LETTERS[q.answer]}.`}
              </p>
              {mode === 'practice' && (
                <button type="button" onClick={() => onChange?.(null)} className="min-h-11 rounded-md px-3 font-semibold text-brand hover:bg-brand-soft">
                  Try again
                </button>
              )}
            </div>
            <h3 className="mt-2 font-semibold">Solution</h3>
            <div className="mt-1 max-w-[70ch] space-y-3">
              <RichText text={q.solution} />
              {q.solutionImage && <Figure src={q.solutionImage} alt={q.solutionImageAlt ?? 'Diagram for this solution'} />}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
