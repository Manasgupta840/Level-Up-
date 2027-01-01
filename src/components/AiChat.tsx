import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { useAccount } from '../lib/account'
import { ARTICLE_SUGGESTIONS, CHECKED_QUESTION_SUGGESTIONS, NEXT_SUGGESTIONS, OPEN_QUESTION_SUGGESTIONS, PASSAGE_SUGGESTIONS, QUESTION_LIMIT, linksFor, requestFor, subTopicsIn, suggestionsFrom, summaryOf, tidyAnswer, type Passage, type Suggestion } from '../lib/aiContext'
import { agree, getChat, hasAgreed, keepChat, type Turn } from '../lib/chat'
import { useInsights } from '../lib/insights'
import { getState } from '../lib/store'
import { RichText } from './RichText'
import { Thinking } from './Thinking'

const LINKED = 3 // Sub-topics with links under one answer.
const primary = 'inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90'
const secondary = 'inline-flex min-h-11 items-center justify-center rounded-md border border-control bg-surface px-4 font-semibold hover:bg-sunken'

/** What the student picked on the page. `explain` asks about it at once, otherwise it waits beside the question box. */
export type Picked = { passage: Passage; explain: boolean }
/** The chat beside an article or questions. */
type Beside = { /** The article that is open, as "topic/sub-topic". */ article?: string; picked: Picked | null; /** The chat has taken over what was picked. */ onTaken: () => void }

/** Asks the student to sign in, and once to confirm the notice, before the chat. */
export function AiChat({ beside }: { beside?: Beside }) {
  const { status } = useAccount()
  const { pathname, search } = useLocation()
  const owner = status === 'signed-in' ? getState().owner ?? '' : ''
  const [agreed, setAgreed] = useState(false)

  if (status === 'loading') return <p role="status" className="text-muted">Signing in…</p>
  if (!owner)
    return (
      <div className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Sign in to ask the AI</h2>
        <p className="mt-1 text-muted">It can explain topics, and suggest what to study from your results.</p>
        <Link to="/sign-in" state={{ from: pathname + search }} className={`mt-4 ${primary}`}>Sign in</Link>
      </div>
    )
  if (!agreed && !hasAgreed(owner)) return <Notice onAgree={() => { agree(owner); setAgreed(true) }} />
  return <Chat key={owner} beside={beside} />
}

function Notice({ onAgree }: { onAgree: () => void }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onAgree() }} className="max-w-[70ch] rounded-lg border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">Before you start</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        <li>The AI is Google Gemini. It gets your questions, a summary of your results and the article or practice question you ask about. We do not add your name, email or notes.</li>
        <li>Google may use what you type to improve its products, and people may read it. <strong>Do not enter personal information.</strong></li>
        <li>The AI can make mistakes. Check important facts.</li>
      </ul>
      <label className="mt-4 flex cursor-pointer items-start gap-3 font-medium">
        <input type="checkbox" required className="mt-1 size-5 shrink-0 accent-brand" />
        I am 18 or older, and I am not in the European Economic Area, Switzerland or the UK.
      </label>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className={primary}>Agree and continue</button>
        <Link to="/privacy" className="inline-flex min-h-11 items-center text-brand underline">Privacy</Link>
      </div>
    </form>
  )
}

function Chat({ beside }: { beside?: Beside }) {
  const { report, evidence } = useInsights()
  const [turns, setTurns] = useState<Turn[]>(() => (beside ? [] : getChat()))
  const [passage, setPassage] = useState<Passage>()
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const running = useRef<AbortController | null>(null)
  const latest = useRef<HTMLLIElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!beside) keepChat(turns)
  }, [beside, turns])
  useEffect(() => () => running.current?.abort(), [])

  const send = async (text: string, { about, earlier = turns, passage }: { about?: string; earlier?: Turn[]; passage?: Passage } = {}) => {
    const asked = text.trim()
    if (!asked || running.current) return
    const control = new AbortController()
    running.current = control
    const inQuestion = about ? [about] : subTopicsIn(asked)
    const here = passage?.about ?? beside?.article
    const named = here ? [here, ...inQuestion.filter((key) => key !== here)] : inQuestion
    // "Explain it again" is still about the last sub-topic.
    const subjects = named.length ? named : (earlier.at(-1)?.about ?? [])
    let turn: Turn = { question: asked, passage, answer: '', about: subjects, links: named }
    const show = (change: Partial<Turn>) => {
      turn = { ...turn, ...change }
      setTurns([...earlier, turn])
    }
    show({})
    setBusy(true)
    setStatus('Writing an answer…')
    try {
      const request = await requestFor({ question: asked, about: subjects, earlier, passage, summary: summaryOf(report, evidence.length) })
      const ai = await import('../lib/ai')
      try {
        for await (const piece of ai.ask(request, control.signal)) {
          if (control.signal.aborted) break
          show({ answer: turn.answer + piece })
        }
        if (!control.signal.aborted) {
          const inAnswer = named.length ? [] : subTopicsIn(turn.answer, true)
          show(turn.answer.trim() ? inAnswer.length ? { about: inAnswer, links: inAnswer } : {} : { problem: 'The AI gave no answer. Try asking in a different way.' })
        }
      } catch (e) {
        if (!control.signal.aborted) {
          console.error(e)
          show({ problem: ai.problemFrom(e) })
        }
      }
    } catch {
      if (!control.signal.aborted) show({ problem: 'The AI could not be loaded. Check your internet connection, then try again.' })
    }
    if (running.current !== control) return // A new chat has started since.
    if (control.signal.aborted) show({ problem: 'You stopped this answer.' })
    running.current = null
    setBusy(false)
    setStatus(turn.problem ? '' : 'The answer is ready.')
  }

  // Waits a moment, because React starts effects twice while developing.
  const take = ({ passage, explain }: Picked) => {
    beside?.onTaken()
    if (explain && !busy) return void send(`Explain this part: ${passage.title}`, { passage })
    setPassage(passage)
    // On a phone the keyboard would cover the suggestions.
    if (matchMedia('(pointer: fine)').matches) box.current?.focus({ preventScroll: true })
  }
  const taking = useRef(take)
  taking.current = take
  const picked = beside?.picked
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => taking.current(picked))
    return () => clearTimeout(timer)
  }, [picked])

  const count = turns.length
  useEffect(() => {
    const turn = latest.current
    if (!busy || !count || !turn) return
    // Beside an article only the panel may scroll, or the student would lose their place.
    const panel = turn.closest('[data-chat-panel]')
    if (panel) panel.scrollTop += turn.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16
    else turn.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [busy, count])

  /** Sends a question about the picked text, if there is any. */
  const ask = (text: string, about?: string) => {
    setPassage(undefined)
    void send(text, { about, passage })
  }
  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (busy || !question.trim()) return
    setQuestion('')
    ask(question)
  }
  const startAgain = () => {
    running.current?.abort()
    running.current = null
    setBusy(false)
    setStatus('')
    setTurns([])
    setPassage(undefined)
    box.current?.focus()
  }
  const asked = (s: Suggestion) => turns.some((t) => t.question === s.text)
  const suggestions = passage
    ? !passage.question ? PASSAGE_SUGGESTIONS : passage.checked ? CHECKED_QUESTION_SUGGESTIONS : OPEN_QUESTION_SUGGESTIONS
    : (beside && count ? NEXT_SUGGESTIONS : beside?.article ? ARTICLE_SUGGESTIONS : suggestionsFrom(report, evidence.length)).filter((s) => !asked(s))

  return (
    <div className={beside && 'mx-auto flex min-h-full w-full max-w-3xl flex-col'}>
      {beside && !count && !passage && <p className="mb-4 text-muted">Select any text on this page to ask about it.</p>}
      {count > 0 && (
        <ol aria-label="Conversation" className="space-y-8">
          {turns.map((turn, i) => {
            const last = i === count - 1
            const writing = last && busy
            return (
              <li key={i} ref={last ? latest : undefined} className="scroll-mt-4">
                <div className="ml-auto w-fit max-w-[85%] rounded-lg bg-brand-soft px-4 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {/* A heading is already named in the question. */}
                  {turn.passage && !turn.question.includes(turn.passage.title) && <blockquote className="mb-2 line-clamp-3 border-l-4 border-brand pl-3 text-sm">{turn.passage.text}</blockquote>}
                  <p><span className="sr-only">You asked: </span>{turn.question}</p>
                </div>
                <div className="mt-3 rounded-lg border border-line bg-surface p-4 sm:p-5">
                  {turn.answer && <div className="max-w-[70ch] [overflow-wrap:anywhere]"><RichText text={tidyAnswer(turn.answer)} article /></div>}
                  {writing && !turn.answer && <Thinking />}
                  {turn.problem && (
                    <div className={turn.answer ? 'mt-4 border-t border-line pt-3' : ''}>
                      <p role="alert" className="font-medium">{turn.problem}</p>
                      {last && <button type="button" onClick={() => void send(turn.question, { about: named(turn), earlier: turns.slice(0, -1), passage: turn.passage })} className={`mt-3 ${secondary}`}>Try again</button>}
                    </div>
                  )}
                  {!writing && turn.answer && <Links about={turn.links} open={beside?.article} />}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {!busy && suggestions.length > 0 && (
        <section aria-label="Suggested questions" className={`${count ? 'mt-6' : ''} ${beside ? 'mb-6' : ''}`}>
          <h2 className={count ? 'text-sm font-semibold text-muted' : 'text-lg font-bold'}>{passage ? 'Ask about the selected text' : count ? 'Ask next' : 'Suggested questions'}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <li key={s.text}><button type="button" onClick={() => ask(s.text, s.about)} className="min-h-11 rounded-md border border-control bg-surface px-4 py-2 text-left font-medium hover:border-brand hover:bg-brand-soft">{s.text}</button></li>
            ))}
          </ul>
        </section>
      )}

      <form onSubmit={submit} className={`sticky bottom-0 -mx-1 border-t border-line bg-page px-1 pt-3 pb-3 ${beside ? 'mt-auto' : 'mt-6'}`}>
        {passage && (
          <div className="mb-2 flex items-start gap-2 rounded-md bg-brand-soft py-1 pl-3">
            <blockquote aria-label="Selected text" className="my-1.5 line-clamp-3 min-w-0 flex-1 border-l-4 border-brand pl-3 text-sm [overflow-wrap:anywhere]">{passage.text}</blockquote>
            <button type="button" aria-label="Remove the selected text" onClick={() => setPassage(undefined)} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-surface">
              <svg aria-hidden viewBox="0 0 20 20" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
            </button>
          </div>
        )}
        <label htmlFor="ai-question" className="font-semibold">Your question</label>
        <div className="mt-1 flex items-end gap-2">
          <textarea
            id="ai-question"
            ref={box}
            rows={2}
            value={question}
            maxLength={QUESTION_LIMIT}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
              e.preventDefault()
              submit()
            }}
            placeholder={passage ? 'Ask about the selected text' : beside?.article ? 'Ask about this article' : 'Ask about a topic or your results'}
            className="block min-w-0 flex-1 resize-none rounded-md border border-control bg-surface px-3 py-2 placeholder:text-muted"
          />
          {busy ? <button type="button" onClick={() => running.current?.abort()} className={secondary}>Stop</button> : <button type="submit" disabled={!question.trim()} className={`${primary} disabled:opacity-50`}>Ask</button>}
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm text-muted">AI can make mistakes. Check important facts.{question.length >= QUESTION_LIMIT * 0.9 && ` ${question.length} of ${QUESTION_LIMIT} characters used.`}</p>
          {count > 0 && <button type="button" onClick={startAgain} className="min-h-11 font-medium text-brand hover:underline">New chat</button>}
        </div>
        <p role="status" className="sr-only">{status}</p>
      </form>
    </div>
  )
}

/** A suggestion knows its sub-topic, so asking again must keep it. */
const named = (turn: Turn) => (turn.about.length === 1 ? turn.about[0] : undefined)

/** `open` is the article on screen, which needs no link. */
function Links({ about, open }: { about: string[]; open?: string }) {
  if (!about.length) return null
  const link = 'inline-flex min-h-11 items-center text-brand underline'
  return (
    <div className="mt-5 border-t border-line pt-3">
      <h3 className="text-sm font-semibold text-muted">Study material</h3>
      <ul className="divide-y divide-line">
        {about.slice(0, LINKED).map((key) => {
          const { name, article, practice, google, youtube } = linksFor(key)
          return (
            <li key={key} className="flex flex-wrap items-center gap-x-4 py-1">
              <span className="font-semibold">{name}</span>
              {key !== open && <Link to={article} aria-label={`Article on ${name}`} className={link}>Article</Link>}
              <Link to={practice} aria-label={`Practise ${name}`} className={link}>Practise</Link>
              <a href={google} target="_blank" rel="noreferrer" aria-label={`Search Google for ${name}, opens a new tab`} className={link}>Search Google</a>
              <a href={youtube} target="_blank" rel="noreferrer" aria-label={`Search YouTube for ${name}, opens a new tab`} className={link}>Search YouTube</a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
