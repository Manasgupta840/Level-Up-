import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { CONDITIONS, Card, Columns, ConditionMark, RangeBar, ticksFor } from '../components/AnalyticsCharts'
import { useAccount } from '../lib/account'
import { RULES, analyse, streakOf, weeksOf, type Condition, type DetailResult, type Evidence } from '../lib/analytics'
import { dayOf } from '../lib/board'
import { LEVELS, LEVEL_NAME, exam, minutesOf, mock as pattern, options, topics } from '../lib/data'
import { accountsEnabled } from '../lib/firebaseConfig'
import { duration, marksText } from '../lib/format'
import { names, useInsights } from '../lib/insights'
import { scoreOf, type Mock } from '../lib/mocks'
import { studyKey } from '../lib/study'
import { GOALS, setGoal, totalsOf, useTime } from '../lib/time'

const WEEKS = 8
const DAYS = 14
const MOCKS_SHOWN = 10
const ACTIVE_SECONDS = 5 * 60 // This much study makes a streak day, even without answers.
const RUSHED = 0.4 // Read in less than this share of the expected time.
const box = 'mt-3 rounded-lg border border-line bg-surface p-4 sm:p-6'

const dateOf = (day: number, style: Intl.DateTimeFormatOptions) => new Date(day * 86_400_000).toLocaleDateString('en-IN', { ...style, timeZone: 'UTC' })
const shortDate = (day: number) => dateOf(day, { day: 'numeric', month: 'short' })
const percent = (n: number) => `${Math.round(n * 100)}%`
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const minutes = (seconds: number) => Math.round(seconds / 60)

export function Analytics() {
  const { evidence, practice, report, input, mocks, study, now } = useInsights()
  const time = useTime()
  const { status } = useAccount()
  const { hash } = useLocation()
  const today = dayOf(now)
  useEffect(() => {
    document.title = 'Analytics | Level Up'
    // The Home page links straight to the revision list.
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [hash])
  // The same estimate, from only what was known at the end of each week.
  const growth = useMemo(() => weeksOf(evidence, dayOf(input.now), dayOf, WEEKS).map((w) => analyse({ ...input, evidence: evidence.filter((e) => dayOf(e.t) <= w.to) }).score), [evidence, input])
  const totals = useMemo(() => totalsOf(time), [time])

  const timed = Object.keys({ ...totals.readDays, ...totals.practiceDays }).length > 0
  if (!evidence.length && !timed)
    return (
      <>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <div className="mt-8 rounded-lg border border-dashed border-control p-6">
          <p className="font-semibold">Nothing to analyse yet.</p>
          <p className="text-muted">Answer some questions and you will see your estimated score, weak areas and what to study next.</p>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand">Choose a topic</Link>
        </div>
      </>
    )

  return (
    <>
      <h1 className="text-3xl font-bold">Analytics</h1>
      <p className="mt-1 text-muted">How ready you are, and what to do next.</p>
      {accountsEnabled && status === 'guest' && (
        <p className="mt-3 rounded-md bg-brand-soft px-4 py-3">
          This is based only on this browser. <Link to="/sign-in" state={{ from: '/analytics' }} className="font-semibold text-brand underline">Sign in</Link> to include your work on every device.
        </p>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[3fr_2fr]">
        <Readiness report={report} answers={evidence.length} />
        <Today today={today} evidence={evidence} totals={totals} goal={time.goal} />
      </div>
      <Next items={report.next.slice(0, 5)} />
      <Due items={report.due} today={today} />
      <Strength report={report} />
      <SubTopics report={report} />
      <Trend evidence={evidence} today={today} growth={growth} max={report.max} />
      <Time today={today} totals={totals} practice={practice} read={(key) => study[key]?.r ?? false} />
      <Mocks mocks={mocks.filter((m) => !m.topic)} />
      <Method />
    </>
  )
}

type Report = ReturnType<typeof analyse>
type Totals = ReturnType<typeof totalsOf>
type EvidenceList = Evidence[]

function Readiness({ report, answers }: { report: Report; answers: number }) {
  const { score, max, covered } = report
  const needed = pattern.questions * pattern.marks * pattern.cutoff
  const missing = [
    answers < RULES.scoreAnswers && plural(RULES.scoreAnswers - answers, 'more answer'),
    covered < RULES.scoreTopics && plural(RULES.scoreTopics - covered, 'more topic'),
  ].filter(Boolean)
  return (
    <section aria-labelledby="readiness" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 id="readiness" className="text-lg font-semibold">Estimated exam score</h2>
      {score ? (
        <>
          <p className="mt-2"><strong className="text-4xl sm:text-5xl">{Math.round(score.low)} to {Math.round(score.high)}</strong> <span className="text-lg text-muted">of {max} marks</span></p>
          <p className="mt-1 font-semibold">
            {score.pass >= 0.85 ? 'You would probably clear the cut-off today.' : score.pass >= 0.5 ? 'You are more likely than not to clear the cut-off today.' : score.pass >= 0.15 ? 'You are close, but would probably miss the cut-off today.' : 'You are not ready to clear the cut-off yet.'}
          </p>
          <div className="mt-6">
            <RangeBar tall low={score.low} high={score.high} mean={score.mean} max={max} line={needed} />
            <div aria-hidden className="relative mt-3 h-5 text-sm text-muted tabular-nums">
              <span className="absolute left-0">0</span>
              <span className="absolute -translate-x-1/2 font-semibold whitespace-nowrap text-ink" style={{ left: `${(needed / max) * 100}%` }}>Cut-off {needed}</span>
              <span className="absolute right-0">{max}</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted">
            An estimate for {exam} if you answer all {pattern.questions} questions. About 8 papers in 10 should fall in this range. The middle is {Math.round(score.mean)}.
            {covered < topics.length && ` You have answered questions in ${covered} of ${topics.length} topics, so the rest is a guess.`}
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 text-2xl font-bold">Not enough answers yet</p>
          <p className="mt-1 text-muted">Your estimate appears after {missing.join(' and ')}. Until then it would be mostly a guess.</p>
          <span aria-hidden className="mt-4 block h-3 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-chart-1" style={{ width: `${Math.min(100, (answers / RULES.scoreAnswers) * 100)}%` }} /></span>
          <p className="mt-2 text-sm text-muted tabular-nums">{answers} of {RULES.scoreAnswers} answers, {covered} of {RULES.scoreTopics} topics</p>
        </>
      )}
    </section>
  )
}

function Today({ today, evidence, totals, goal }: { today: number; evidence: EvidenceList; totals: Totals; goal: number }) {
  const active = new Set(evidence.map((e) => dayOf(e.t)))
  const secondsOn = (day: number | string) => (totals.readDays[day] ?? 0) + (totals.practiceDays[day] ?? 0)
  for (const day of Object.keys({ ...totals.readDays, ...totals.practiceDays })) if (secondsOn(day) >= ACTIVE_SECONDS) active.add(Number(day))
  const done = evidence.filter((e) => dayOf(e.t) === today).length
  const streak = streakOf(active, today)
  return (
    <section aria-labelledby="today" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="today" className="text-lg font-semibold">Today</h2>
        <label className="flex items-center gap-2 text-sm text-muted">
          Daily goal
          <select value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="min-h-11 rounded-md border border-control bg-surface px-2 text-base text-ink">
            {GOALS.map((g) => <option key={g} value={g}>{g} questions</option>)}
          </select>
        </label>
      </div>
      <p className="mt-2"><strong className="text-3xl">{done}</strong> <span className="text-muted">of {plural(goal, 'question')}</span></p>
      <span aria-hidden className="mt-2 block h-3 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-chart-1" style={{ width: `${Math.min(100, (done / goal) * 100)}%` }} /></span>
      <p className="mt-2 text-sm text-muted">{done >= goal ? 'Goal reached. Well done.' : `${goal - done} to go.`}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <div><dt className="text-sm text-muted">Streak</dt><dd className="text-xl font-bold">{plural(streak, 'day')}</dd></div>
        <div><dt className="text-sm text-muted">Studied today</dt><dd className="text-xl font-bold">{minutes(secondsOn(today))} min</dd></div>
      </dl>
      {streak > 0 && !active.has(today) && <p className="mt-2 text-sm text-muted">Answer one question today to keep your streak.</p>}
    </section>
  )
}

function reasonFor(d: DetailResult) {
  const about = `About ${percent(d.p)} on medium questions`
  if (d.condition === 'new') return d.advice === 'read' ? 'Not started. Read the article, then practise.' : 'Not started.'
  if (d.condition === 'few') return d.answers ? `Only ${plural(d.answers, 'answer')} so far. ${RULES.enoughAnswers} are needed to judge it.` : 'You have read the article. Now test yourself.'
  if (d.condition === 'weak') return d.advice === 'read' ? `${about}, and you have not read the article.` : `${about}. Practise more, and look at the exam traps in the article.`
  return `${about}. Practise the harder ones.`
}

/** "6 of 10 wrong, mostly easy questions, 3 days ago." */
function mistakesIn(d: DetailResult, today: number) {
  const wrong = LEVELS.reduce((n, l) => n + d.levels[l][1], 0)
  const worst = LEVELS.reduce((a, b) => (d.levels[b][1] > d.levels[a][1] ? b : a))
  const most = d.levels[worst][1]
  const level = most === wrong ? `all ${LEVEL_NAME[worst].toLowerCase()} questions, ` : most > wrong / 2 ? `mostly ${LEVEL_NAME[worst].toLowerCase()} questions, ` : ''
  return `${wrong} of ${d.answers} wrong, ${level}${plural(today - dayOf(d.last!), 'day')} ago.`
}

const linkTo = (d: DetailResult) => `/study/${d.topic}/${d.detail}${d.advice === 'read' ? '' : '?tab=practice'}`
const nameOf = (d: DetailResult) => names.get(studyKey(d.topic, d.detail))!

function Row({ item, text, side, action, to = linkTo(item) }: { item: DetailResult; text: string; side?: string; action: string; to?: string }) {
  const { topic, detail } = nameOf(item)
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-6">
      <div className="min-w-0 flex-1 basis-full sm:basis-0">
        <h3 className="font-semibold">{detail.name} <span className="text-sm font-normal text-muted">{topic.name}</span></h3>
        <p className="text-sm text-muted">{text}</p>
      </div>
      {side && <p className="shrink-0 text-sm font-semibold tabular-nums">{side}</p>}
      <Link to={to} aria-label={`${action} ${detail.name}`} className="ml-auto flex min-h-11 min-w-24 shrink-0 items-center justify-center rounded-md border border-control px-4 font-semibold hover:border-brand hover:bg-brand-soft">{action}</Link>
    </li>
  )
}

function Next({ items }: { items: DetailResult[] }) {
  return (
    <Card id="next" title="What to study next" note="Sub-topics where more work could add the most marks come first.">
      {items.length ? (
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
          {items.map((d) => <Row key={studyKey(d.topic, d.detail)} item={d} text={reasonFor(d)} side={`Up to +${d.gain.toFixed(1)} marks`} action={d.advice === 'read' ? 'Read' : 'Practise'} />)}
        </ul>
      ) : (
        <p className={box}>Nothing urgent. Take a mock test to check yourself.</p>
      )}
    </Card>
  )
}

const DUE_SHOWN = 5

function Due({ items, today }: { items: DetailResult[]; today: number }) {
  const [all, setAll] = useState(false)
  return (
    <Card id="due" title="Due for revision" note="Weak sub-topics to try again come first, then ones you knew but have probably started to forget. A few questions now will help you remember them for longer.">
      {items.length ? (
        <>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
            {(all ? items : items.slice(0, DUE_SHOWN)).map((d) => (
              <Row
                key={studyKey(d.topic, d.detail)}
                item={d}
                to={`/study/${d.topic}/${d.detail}?tab=practice`}
                text={d.retry ? `Weak: ${mistakesIn(d, today)} Time to try again.${d.advice === 'read' ? ' You have not read the article yet.' : ''}` : `Last practised ${plural(today - dayOf(d.last!), 'day')} ago. You probably remember about ${percent(d.recall!)}.`}
                action={d.retry ? 'Practise' : 'Revise'}
              />
            ))}
          </ul>
          {items.length > DUE_SHOWN && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="min-h-11 font-semibold text-brand hover:underline">{all ? 'Show fewer' : `Show all ${items.length}`}</button>}
        </>
      ) : (
        <p className={box}>Nothing is due now.</p>
      )}
    </Card>
  )
}

function Strength({ report }: { report: Report }) {
  const rows = topics.map((topic, i) => ({ topic, r: report.topics[i] })).sort((a, b) => b.topic.weightage - a.topic.weightage)
  return (
    <Card id="strength" title="Topic strength" note={`Your estimated chance of getting a medium question right. The lighter band is the likely range, and it gets narrower as you answer more. Guessing alone gives ${Math.round(100 / options)}%.`}>
      <ul className={`${box} space-y-4`}>
        {rows.map(({ topic, r }) => (
          <li key={topic.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[15rem_1fr_9rem]">
            <span><Link to={`/${topic.id}`} className="font-semibold hover:text-brand hover:underline">{topic.name}</Link> <span className="text-sm whitespace-nowrap text-muted">{topic.weightage} marks</span></span>
            <span className="text-right text-sm tabular-nums sm:order-last">
              {r.answers ? <><strong className="text-base">{percent(r.p)}</strong> <span className="text-muted">({percent(r.low)} to {percent(r.high)})</span></> : <span className="text-muted">No answers yet</span>}
            </span>
            <span className="col-span-2 sm:col-span-1">{r.answers ? <RangeBar low={r.low} high={r.high} mean={r.p} max={1} /> : <span aria-hidden className="block h-2.5 rounded-full bg-sunken" />}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function SubTopics({ report }: { report: Report }) {
  const every = report.topics.flatMap((t) => t.details)
  return (
    <Card id="map" title="All sub-topics" note="The condition of each sub-topic. Choose one to study it.">
      <div className={box}>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-line pb-4 text-sm">
          {(Object.keys(CONDITIONS) as Condition[]).map((c) => (
            <li key={c} className="flex items-center gap-2">
              <span className={`grid size-6 place-items-center rounded-md border ${CONDITIONS[c].box}`}><ConditionMark condition={c} /></span>
              {CONDITIONS[c].name} <span className="text-muted tabular-nums">{every.filter((d) => d.condition === c).length}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-5">
          {report.topics.map((t, i) => (
            <section key={t.topic} aria-label={topics[i].name}>
              <h3 className="font-semibold">{topics[i].name}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {t.details.map((d) => (
                  <li key={d.detail}>
                    <Link
                      to={linkTo(d)}
                      title={d.answers ? `${CONDITIONS[d.condition].name}. ${plural(d.answers, 'answer')}, about ${percent(d.p)} on medium questions` : CONDITIONS[d.condition].name}
                      className={`flex min-h-11 items-center gap-2 rounded-md border px-3 py-1 text-sm hover:outline-2 hover:outline-brand ${CONDITIONS[d.condition].box}`}
                    >
                      <ConditionMark condition={d.condition} />
                      {nameOf(d).detail.name}<span className="sr-only">, {CONDITIONS[d.condition].name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Card>
  )
}

function Trend({ evidence, today, growth, max }: { evidence: EvidenceList; today: number; growth: Report['score'][]; max: number }) {
  const weeks = weeksOf(evidence, today, dayOf, WEEKS)
  const base = weeks.map((w) => ({ key: w.to, label: shortDate(w.to), name: `${shortDate(w.from)} to ${shortDate(w.to)}` }))
  return (
    <Card id="trend" title="Your last 8 weeks">
      <div className={box}>
        <Columns
          title="Estimated exam score"
          ticks={[0, 25, 50, 75, 100].map((n) => (n / 100) * max)}
          series={[{ name: 'Estimated score', fill: 'bg-chart-1' }]}
          line={{ at: max * pattern.cutoff, name: `Cut-off ${max * pattern.cutoff}` }}
          columns={growth.map((s, i) => ({
            ...base[i],
            values: null,
            range: s,
            text: s ? `about ${Math.round(s.mean)} of ${max} marks, likely ${Math.round(s.low)} to ${Math.round(s.high)}` : 'not enough answers yet',
          }))}
        />
        <p className="text-sm text-muted">The dot is the middle estimate and the band is the likely range at the end of each week. Past weeks are worked out again from the results we still have, so they are estimates too.</p>
      </div>
      <p className="mt-4 text-muted">The next two charts count only your first attempt at each question.</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-6">
          <Columns
            title="Right first time"
            unit="%"
            ticks={[0, 25, 50, 75, 100]}
            series={[{ name: 'Right first time', fill: 'bg-chart-1' }]}
            columns={weeks.map((w, i) => ({ ...base[i], values: w.answered ? [(w.correct / w.answered) * 100] : null, text: w.answered ? `${percent(w.correct / w.answered)}, ${w.correct} of ${w.answered}` : 'no new questions' }))}
          />
        </div>
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-6">
          <Columns
            title="New questions answered"
            ticks={ticksFor(Math.max(...weeks.map((w) => w.answered)))}
            series={[{ name: 'New questions', fill: 'bg-chart-1' }]}
            columns={weeks.map((w, i) => ({ ...base[i], values: [w.answered], text: plural(w.answered, 'question') }))}
          />
        </div>
      </div>
    </Card>
  )
}

function Time({ today, totals, practice, read }: { today: number; totals: Totals; practice: EvidenceList; read: (key: string) => boolean }) {
  const days = Array.from({ length: DAYS }, (_, i) => today - DAYS + 1 + i)
  const on = (day: number) => [(totals.readDays[day] ?? 0) / 60, (totals.practiceDays[day] ?? 0) / 60]
  const examPace = (pattern.minutes * 60) / pattern.questions
  // Only days with recorded time count, because older answers have none.
  const practiceSeconds = Object.values(totals.practiceDays).reduce((a, b) => a + b, 0)
  const answered = practice.filter((e) => totals.practiceDays[dayOf(e.t)]).length
  const articles = Object.entries(totals.read).flatMap(([key, seconds]) => {
    const at = names.get(key)
    const expected = at && minutesOf(at.topic.id, at.detail.id)
    return at && expected && read(key) ? [{ key, ...at, seconds, expected: expected * 60 }] : []
  })
  const spent = articles.reduce((n, a) => n + a.seconds, 0)
  const expected = articles.reduce((n, a) => n + a.expected, 0)
  const rushed = articles.filter((a) => a.seconds < a.expected * RUSHED).sort((a, b) => a.seconds / a.expected - b.seconds / b.expected).slice(0, 3)
  return (
    <Card id="time" title="Study time" note="Counted while a page is open and in use. It stops after 2 minutes without scrolling, clicking or typing.">
      <div className="mt-3 grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-6">
          <Columns
            title="Minutes a day"
            ticks={ticksFor(Math.max(...days.map((d) => on(d)[0] + on(d)[1])))}
            series={[{ name: 'Practice', fill: 'bg-chart-1' }, { name: 'Reading', fill: 'bg-chart-2' }]}
            columns={days.map((d) => {
              const [r, p] = on(d)
              return { key: d, label: shortDate(d), name: dateOf(d, { weekday: 'short', day: 'numeric', month: 'short' }), values: [p, r], text: r + p ? `${Math.round(p)} min practice, ${Math.round(r)} min reading` : 'no study time' }
            })}
          />
        </div>
        <div className="space-y-5 rounded-lg border border-line bg-surface p-4 sm:p-6">
          <div>
            <h3 className="font-semibold">Practice speed</h3>
            {answered >= RULES.enoughAnswers ? (
              <>
                <p className="mt-1"><strong className="text-2xl">{duration((practiceSeconds / answered) * 1000)}</strong> <span className="text-muted">a question</span></p>
                <p className="text-sm text-muted">The exam gives you {examPace} seconds. Your time includes reading solutions, so being a little slower is fine.</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted">Shown after {RULES.enoughAnswers} timed answers. The exam gives you {examPace} seconds a question.</p>
            )}
          </div>
          <div className="border-t border-line pt-4">
            <h3 className="font-semibold">Reading</h3>
            {articles.length ? (
              <>
                <p className="mt-1"><strong className="text-2xl">{minutes(spent)} min</strong> <span className="text-muted">on {plural(articles.length, 'article')} marked as read</span></p>
                <p className="text-sm text-muted">A normal reading pace would take about {minutes(expected)} min.</p>
                {rushed.length > 0 && (
                  <>
                    <p className="mt-2 text-sm font-semibold">Read very quickly, maybe worth another look:</p>
                    <ul className="text-sm">{rushed.map((a) => <li key={a.key}><Link to={`/study/${a.key}`} className="inline-flex min-h-11 items-center text-brand underline sm:min-h-8">{a.detail.name}</Link> <span className="text-muted tabular-nums">{duration(a.seconds * 1000)} of about {minutes(a.expected)} min</span></li>)}</ul>
                  </>
                )}
              </>
            ) : (
              <p className="mt-1 text-sm text-muted">Mark an article as read to compare your reading time with the expected time.</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

/** What a blind guess is worth on average, as a share of a question's marks. */
const guessWorth = 1 / options - (1 - 1 / options) * pattern.penalty
const guessingAdvice = `A blind guess between ${options} options ${Math.abs(guessWorth) < 1e-9 ? 'gains nothing' : guessWorth > 0 ? 'gains a little' : 'loses marks'} over time. If you can rule out even one option, guessing is ${guessWorth > 0 ? 'clearly ' : ''}worth it.`

function Mocks({ mocks }: { mocks: Mock[] }) {
  if (!mocks.length)
    return (
      <Card id="mocks" title="Mock tests">
        <p className={box}>No finished full papers yet. <Link to="/mock-test" className="font-semibold text-brand underline">Take a mock test</Link> to see your scores here.</p>
      </Card>
    )
  const shown = mocks.slice(0, MOCKS_SHOWN).reverse()
  const scores = shown.map((m) => ({ m, r: scoreOf(m) }))
  const lost = scores.reduce((n, { m, r }) => n + r.wrong * m.marks * m.penalty, 0) / scores.length
  const newest = shown[shown.length - 1]
  return (
    <Card id="mocks" title="Mock tests" note={`${mocks.length > MOCKS_SHOWN ? `Your last ${MOCKS_SHOWN} papers. ` : ''}Papers are kept only in the browser you took them in. Papers on one topic are not in this chart, but their answers count in your topic strength.`}>
      <div className={box}>
        <Columns
          title="Score, % of marks"
          unit="%"
          ticks={[0, 25, 50, 75, 100]}
          series={[{ name: 'Score', fill: 'bg-chart-1' }]}
          line={{ at: newest.cutoff * 100, name: `Cut-off ${newest.cutoff * 100}%` }}
          columns={scores.map(({ m, r }) => ({
            key: m.id,
            label: shortDate(dayOf(m.started)),
            name: new Date(m.started).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            values: [(r.score / r.max) * 100],
            text: `${marksText(r.score)} of ${r.max} marks, ${r.correct} right, ${r.wrong} wrong, ${r.blank} blank`,
          }))}
        />
        <p className="mt-2 border-t border-line pt-4">
          Wrong answers cost you <strong>{marksText(Math.round(lost * 10) / 10)} marks</strong> a paper on average.
          <span className="text-muted"> {guessingAdvice}</span>
        </p>
      </div>
    </Card>
  )
}

function Method() {
  return (
    <details className="mt-8 rounded-lg border border-line bg-surface px-4 sm:px-6">
      <summary className="min-h-14 cursor-pointer content-center font-semibold">How this is worked out</summary>
      <div className="max-w-[70ch] space-y-3 pb-5">
        <p>These are estimates to guide your study, not promises about your result.</p>
        <p><strong>Which answers count.</strong> Your first attempt at each question, and later attempts at least a day apart. Trying again straight after reading the solution does not count. Answers in mock tests count too.</p>
        <p><strong>Strength.</strong> A right answer on a hard question counts for more than one on an easy question, and the 1 in {options} chance of guessing is taken into account. With few answers, a sub-topic is judged partly by the rest of its topic. This method is called item response theory.</p>
        <p><strong>Exam score.</strong> Your chance in each topic, multiplied by its number of questions in the paper, with marks taken off for wrong answers. The range includes luck on the day.</p>
        <p><strong>Revision.</strong> Memory fades with time, and lasts longer after each separate day of successful practice. We use the forgetting curve from FSRS, a method made for flashcards. A sub-topic you know is due when you would remember less than {percent(RULES.recallBelow)}. A weak one comes back {RULES.retryAfter} days after you last practised it.</p>
        <p><strong>Marks to gain.</strong> How much your estimated score would rise if you became strong in that sub-topic.</p>
        <p><strong>Weak</strong> means under {percent(RULES.weakBelow)} on medium questions, and <strong>strong</strong> means {percent(RULES.strongFrom)} or more.</p>
      </div>
    </details>
  )
}
