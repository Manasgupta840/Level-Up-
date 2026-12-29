/* The formulas behind the Analytics page. Explained in docs/design.md.
   Kept free of browser code so it is easy to test. */
import type { Level } from './data'

const DAY = 86_400_000
const LEVELS: Level[] = ['easy', 'medium', 'hard']

/* Evidence */

/** One result of one question. */
export type Result = { id: string; topic: string; detail: string; level: Level; ok: boolean; t: number }
/** first: the first time this question was answered. */
export type Evidence = Result & { first: boolean }

/** Keeps the first result of each question, and later ones at least a day apart. Trying again right after reading the solution proves nothing. */
export function evidenceFrom(results: Result[]): Evidence[] {
  const last = new Map<string, number>()
  return [...results]
    .sort((a, b) => a.t - b.t)
    .flatMap((r) => {
      const before = last.get(r.id)
      if (before !== undefined && r.t - before < DAY) return []
      last.set(r.id, r.t)
      return [{ ...r, first: before === undefined }]
    })
}

/* Skill: item response theory. Each level has a fixed difficulty. `guess` is the chance of a right guess. */

const DIFFICULTY: Record<Level, number> = { easy: -1, medium: 0, hard: 1 }
const chanceOf = (guess: number, skill: number, level: Level) => guess + (1 - guess) / (1 + Math.exp(DIFFICULTY[level] - skill))
const GRID = Array.from({ length: 101 }, (_, i) => -5 + i / 10)
/** How much students differ, how much a student's topics differ, and how much sub-topics differ within a topic. */
const SPREAD = { student: 1.2, topic: 0.7, detail: 0.7 }

type Tally = Record<Level, [right: number, wrong: number]>
type Skill = { mean: number; sd: number; /** Average chance of a right answer, by level. */ p: Record<Level, number> }

function tally(evidence: Evidence[]): Tally {
  const t: Tally = { easy: [0, 0], medium: [0, 0], hard: [0, 0] }
  for (const e of evidence) t[e.level][e.ok ? 0 : 1]++
  return t
}

/** The average skill that fits the answers, starting from what is expected (mean and sd) before seeing them. */
function skillFrom(guess: number, answers: Tally, mean: number, sd: number): Skill {
  const chance = (skill: number, l: Level) => chanceOf(guess, skill, l)
  const logs = GRID.map((s) => {
    let sum = -((s - mean) ** 2) / (2 * sd * sd)
    for (const l of LEVELS) {
      const p = chance(s, l)
      sum += answers[l][0] * Math.log(p) + answers[l][1] * Math.log(1 - p)
    }
    return sum
  })
  const top = Math.max(...logs)
  const weights = logs.map((l) => Math.exp(l - top))
  const total = weights.reduce((a, b) => a + b, 0)
  const average = (f: (s: number) => number) => GRID.reduce((sum, s, i) => sum + weights[i] * f(s), 0) / total
  const m = average((s) => s)
  return {
    mean: m,
    sd: Math.sqrt(average((s) => (s - m) ** 2)),
    p: Object.fromEntries(LEVELS.map((l) => [l, average((s) => chance(s, l))])) as Record<Level, number>,
  }
}

/** Adds doubt to an estimate, up to a limit. Without answers the added doubt is infinite and only the limit counts. */
const widen = (s: Skill, by: number, limit = SPREAD.student): Skill => ({ ...s, sd: Math.min(limit, Math.hypot(s.sd, by)) })

/* Forgetting: the FSRS curve. Memory lasts longer after each separate day that went well. */

const FIRST_MEMORY = 3 // Days until recall falls to 90%.
const GROWTH = 2.5
const LONGEST_MEMORY = 180
const WENT_WELL = 0.6
const recallAfter = (days: number, memory: number) => (1 + ((19 / 81) * Math.max(0, days)) / memory) ** -0.5

function memoryOf(evidence: Evidence[], dayOf: (t: number) => number) {
  const days = new Map<number, [number, number]>()
  for (const e of evidence) {
    const [n, right] = days.get(dayOf(e.t)) ?? [0, 0]
    days.set(dayOf(e.t), [n + 1, right + (e.ok ? 1 : 0)])
  }
  let memory = 0
  for (const [n, right] of days.values()) memory = right / n < WENT_WELL || !memory ? FIRST_MEMORY : Math.min(memory * GROWTH, LONGEST_MEMORY)
  return memory
}

/* Everything together */

export const RULES = { enoughAnswers: 5, weakBelow: 0.5, strongFrom: 0.75, recallBelow: 0.9, /** Days until a weak sub-topic comes back. */ retryAfter: 2, scoreAnswers: 30, scoreTopics: 3 }
/** Chance on a medium question that "what to study next" aims for. */
const TARGET_SKILL = 1.5

export type Condition = 'new' | 'few' | 'weak' | 'middle' | 'strong' | 'due'
export type Advice = 'read' | 'practise' | 'revise' | 'none'
export type DetailResult = {
  topic: string
  detail: string
  answers: number
  /** Right and wrong, by level. */
  levels: Tally
  /** Estimated chance of getting a medium question right. */
  p: number
  /** Time of the last result. */
  last?: number
  recall?: number
  condition: Condition
  advice: Advice
  /** Weak, and long enough ago to try again. */
  retry: boolean
  /** Marks to win in the paper by getting strong here. */
  gain: number
}
export type TopicResult = { topic: string; answers: number; p: number; low: number; high: number; details: DetailResult[] }
export type Score = { mean: number; low: number; high: number; /** Chance of reaching the cut-off. */ pass: number }
export type Input = {
  evidence: Evidence[]
  /** questions: how many the paper asks from this topic. ready: the article is written. */
  topics: { id: string; questions: number; details: { id: string; read: boolean; ready: boolean }[] }[]
  mix: Record<Level, number>
  marks: number
  penalty: number
  /** Options in each question. */
  options: number
  /** Marks needed. */
  needed: number
  now: number
  dayOf: (t: number) => number
}

/** 80% of results fall within this many standard deviations. */
const LIKELY = 1.2816
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))
/** Chance that a normal value is below z (Abramowitz and Stegun 26.2.17). */
export function normalBelow(z: number) {
  const k = 1 / (1 + 0.2316419 * Math.abs(z))
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))))
  return z > 0 ? 1 - tail : tail
}

export function analyse({ evidence, topics, mix, marks, penalty, options, needed, now, dayOf }: Input) {
  const guess = 1 / options
  const chance = (skill: number, l: Level) => chanceOf(guess, skill, l)
  const mixTotal = LEVELS.reduce((n, l) => n + mix[l], 0)
  const overMix = (f: (l: Level) => number) => LEVELS.reduce((sum, l) => sum + (mix[l] / mixTotal) * f(l), 0)
  const swing = marks * (1 + penalty) // Between a right and a wrong answer.

  const byDetail = new Map<string, Evidence[]>()
  for (const e of evidence) {
    const key = `${e.topic}/${e.detail}`
    byDetail.set(key, [...(byDetail.get(key) ?? []), e])
  }

  // Answers from a few topics say less about the others, so the estimate for the student stays wider.
  const tried = (id: string) => evidence.some((e) => e.topic === id)
  const student = widen(skillFrom(guess, tally(evidence), 0, SPREAD.student), Math.hypot(SPREAD.topic / Math.sqrt(topics.filter((t) => tried(t.id)).length), SPREAD.detail / Math.sqrt(byDetail.size)))
  let mean = 0
  let variance = 0
  let shared = 0 // Error in the student estimate moves all topics together, so it adds up instead of averaging out.
  const results: TopicResult[] = topics.map((t) => {
    const mine = t.details.map((d) => byDetail.get(`${t.id}/${d.id}`) ?? [])
    const all = mine.flat()
    const before = Math.hypot(SPREAD.topic, student.sd)
    const topic = widen(skillFrom(guess, tally(all), student.mean, before), SPREAD.detail / Math.sqrt(mine.filter((e) => e.length).length), before)
    const skills = mine.map((e) => skillFrom(guess, tally(e), topic.mean, SPREAD.detail))
    const share = t.questions / t.details.length

    const details = t.details.map((d, i): DetailResult => {
      const list = mine[i]
      const { p } = skills[i]
      const last = list.at(-1)?.t
      const recall = last === undefined ? undefined : recallAfter((now - last) / DAY, memoryOf(list, dayOf))
      const unread = d.ready && !d.read
      const [condition, advice]: [Condition, Advice] = !list.length
        ? unread ? ['new', 'read'] : [d.read ? 'few' : 'new', 'practise']
        : list.length < RULES.enoughAnswers
          ? ['few', 'practise']
          : p.medium < RULES.weakBelow
            ? ['weak', unread ? 'read' : 'practise']
            : recall! < RULES.recallBelow
              ? ['due', 'revise']
              : p.medium < RULES.strongFrom ? ['middle', 'practise'] : ['strong', 'none']
      const gain = share * swing * Math.max(0, overMix((l) => chance(TARGET_SKILL, l) - p[l]))
      return { topic: t.id, detail: d.id, answers: list.length, levels: tally(list), p: p.medium, last, recall, condition, advice, retry: condition === 'weak' && dayOf(now) - dayOf(last!) >= RULES.retryAfter, gain }
    })

    // The paper draws from every sub-topic, so ones without answers count with the topic's estimate.
    const across = (f: (s: Skill) => number) => skills.reduce((sum, s) => sum + f(s), 0) / skills.length
    const right = overMix((l) => across((s) => s.p[l]))
    const skill = across((s) => s.mean)
    const sd = Math.hypot(topic.sd, Math.sqrt(across((s) => s.sd ** 2) / skills.length))
    // How far the chance moves when the skill is one sd higher or lower.
    const wobble = overMix((l) => chance(skill + sd, l) - chance(skill - sd, l)) / 2
    mean += t.questions * (swing * right - marks * penalty)
    shared += swing * t.questions * wobble * (topic.sd / before) ** 2 * (student.sd / Math.max(sd, 1e-6))
    variance += swing ** 2 * (t.questions * right * (1 - right) + (t.questions * wobble) ** 2)
    return {
      topic: t.id,
      answers: all.length,
      p: across((s) => s.p.medium),
      low: chance(skill - LIKELY * sd, 'medium'),
      high: chance(skill + LIKELY * sd, 'medium'),
      details,
    }
  })

  const max = topics.reduce((n, t) => n + t.questions, 0) * marks
  const sd = Math.sqrt(variance + shared ** 2)
  const covered = results.filter((t) => t.answers).length
  const score: Score | undefined =
    evidence.length < RULES.scoreAnswers || covered < RULES.scoreTopics || !sd
      ? undefined
      : { mean: clamp(mean, 0, max), low: clamp(mean - LIKELY * sd, 0, max), high: clamp(mean + LIKELY * sd, 0, max), pass: normalBelow((mean - needed) / sd) }

  const every = results.flatMap((t) => t.details)
  return {
    topics: results,
    score,
    covered,
    max,
    // Anything due is only in the list below, not in both.
    next: every.filter((d) => !d.retry && (d.advice === 'read' || d.advice === 'practise') && d.gain > 0).sort((a, b) => b.gain - a.gain),
    /** Weak ones to try again, by marks to gain, then forgotten ones. */
    due: [...every.filter((d) => d.retry).sort((a, b) => b.gain - a.gain), ...every.filter((d) => d.condition === 'due').sort((a, b) => a.recall! - b.recall!)],
  }
}

/* Habits */

/** Days in a row with some study, up to today. Today may still be empty. */
export function streakOf(active: Set<number>, today: number) {
  let day = active.has(today) ? today : today - 1
  let streak = 0
  while (active.has(day--)) streak++
  return streak
}

/** First attempts in each of the last weeks, oldest first. A week here is 7 days ending today, 7 days before that, and so on. */
export function weeksOf(evidence: Evidence[], today: number, dayOf: (t: number) => number, count: number) {
  const weeks = Array.from({ length: count }, (_, i) => ({ from: today - 7 * (count - i) + 1, to: today - 7 * (count - 1 - i), answered: 0, correct: 0 }))
  for (const e of evidence) {
    const week = weeks[count - 1 - Math.floor((today - Math.min(dayOf(e.t), today)) / 7)]
    if (!e.first || !week) continue
    week.answered++
    if (e.ok) week.correct++
  }
  return weeks
}
