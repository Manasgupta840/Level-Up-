import { useRef, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AskAiButton } from './AskAiButton'
import { useAskAi } from './BesideAi'
import { InlineText, RichText } from './RichText'
import { questionText } from '../lib/aiContext'
import { minutesOf, type Question, type Topic } from '../lib/data'
import type { Answer } from '../lib/store'
import { studyKey } from '../lib/study'

const LETTERS = 'ABCDEFGH'

/** Diagrams sit on white in both themes, because most are drawn in black. */
function Figure({ src, alt }: { src: string; alt?: string }) {
  return <img src={src} alt={alt ?? 'Diagram for this question'} loading="lazy" className="h-auto max-w-full rounded-md border border-line bg-white p-2" />
}

function SaveButton({ number, saved, onSave }: { number: number; saved: boolean; onSave: (saved: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save question ${number} for later`}
      onClick={() => onSave(!saved)}
      className={`-my-2.5 -mr-2 flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-semibold hover:bg-brand-soft hover:text-brand ${saved ? 'text-brand' : 'text-muted'}`}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M5 2.5h10v15l-5-4-5 4z" />
      </svg>
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}

/** Selecting an option's text with the mouse should not also choose that option. */
function keepSelection(e: MouseEvent<HTMLLabelElement>) {
  const selection = getSelection()
  if (e.target instanceof HTMLInputElement || !selection || selection.isCollapsed) return
  if (e.currentTarget.contains(selection.anchorNode)) e.preventDefault()
}

type Props = {
  q: Question
  number: number
  /** Shared data for questions marked `tables`. */
  topic?: Topic
  /** Replaces the sub-topic beside the question number. */
  label?: ReactNode
  /** Shown on its own sub-topic page, so a link to the article is not needed. */
  onOwnPage?: boolean
  saved?: boolean
  onSave?: (saved: boolean) => void
  answer?: Pick<Answer, 's' | 'c'>
  onChange?: (a: { s: number; c: boolean; r: boolean } | null) => void
  /** exam: no checking and no hints. review: results only, nothing can be changed. */
  mode?: 'practice' | 'exam' | 'review'
}

export function QuestionCard({ q, number, topic, label, onOwnPage = false, saved = false, onSave, answer, onChange, mode = 'practice' }: Props) {
  const card = useRef<HTMLElement>(null)
  const askAi = useAskAi()
  const checked = answer?.c ?? false
  const right = checked && answer?.s === q.answer
  const blank = checked && answer?.s === -1
  const detail = topic?.details.find((d) => d.name === q.detail)
  const article = detail && !onOwnPage && mode !== 'exam' && minutesOf(topic!.id, detail.id) ? `/study/${topic!.id}/${detail.id}` : undefined

  return (
    <article ref={card} id={`q${number}`} tabIndex={-1} aria-labelledby={`q${number}-title`} className="scroll-mt-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="flex items-start justify-between gap-x-4">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-4">
          <h2 id={`q${number}-title`} className="font-bold text-brand">Question {number}</h2>
          {mode !== 'exam' && (label ?? (q.detail && (article ? <Link to={article} className="text-sm text-muted underline hover:text-brand">{q.detail}</Link> : <span className="text-sm text-muted">{q.detail}</span>)))}
        </div>
        {onSave && <SaveButton number={number} saved={saved} onSave={onSave} />}
      </div>
      <div id={`q${number}-text`} className="mt-2 max-w-[70ch] space-y-4 text-lg">
        <RichText text={q.question} />
        {q.image && <Figure src={q.image} alt={q.imageAlt} />}
      </div>
      {q.tables && topic?.tables && (
        <details className="mt-4 rounded-md border border-line px-4">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">{topic.tablesTitle ?? 'Tables used here'}</summary>
          <div className="pb-4"><RichText text={topic.tables} /></div>
        </details>
      )}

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
            <label key={i} onClick={keepSelection} className={`flex min-h-12 items-center gap-3 rounded-md border px-3 py-2 has-focus-visible:outline-3 has-focus-visible:outline-brand ${checked ? '' : 'cursor-pointer'} ${box}`}>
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
            {article && <Link to={article} className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand hover:underline">Read this topic: {detail!.name}</Link>}
          </div>
        )}
      </div>
      {askAi && mode !== 'exam' && (
        <AskAiButton
          within={card}
          onAsk={(passage) => askAi({ passage: { ...passage, about: detail && studyKey(topic!.id, detail.id), question: questionText(q, topic, checked ? answer!.s : undefined), checked }, explain: false })}
        />
      )}
    </article>
  )
}
