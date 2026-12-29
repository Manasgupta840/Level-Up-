import counts from 'virtual:question-counts'
import study from 'virtual:study'
import ibAcio from '../data/exams/ib-acio.json'
import sebiGradeA from '../data/exams/sebi-grade-a.json'

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]
export const LEVEL_NAME: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** A sub-topic. The id is permanent, because notes and article files use it. */
export type Detail = { id: string; name: string }
export type Topic = { id: string; name: string; weightage: number; details: Detail[]; /** Shown above the questions. */ note?: string; noteTitle?: string; /** Data that questions marked `tables` refer to. */ tables?: string; tablesTitle?: string }
export type Question = {
  id: string
  detail?: string
  question: string
  image?: string
  imageAlt?: string
  options: { text?: string; image?: string }[]
  answer: number
  solution: string
  solutionImage?: string
  solutionImageAlt?: string
  /** Needs the topic's shared tables to be answered. */
  tables?: boolean
  sample?: boolean
}

type Pattern = {
  questions: number
  marks: number
  minutes: number
  /** Share of a question's marks lost for a wrong answer. */
  penalty: number
  /** Share of all marks needed. */
  cutoff: number
  mix: Record<Level, number>
  /** A shorter paper on one topic. */
  topic: { questions: number; minutes: number; mix: Record<Level, number> }
  minimumBank: number
  /** The real paper asks its topics one after another, not mixed. */
  sections?: boolean
  /** Where the pattern comes from. */
  source: string
}
export type Exam = {
  /** Permanent, because the address and the leaderboard use it. */
  examId: string
  exam: string
  /** Added to the exam's name in headings, such as "IT". */
  subject?: string
  /** Who holds the exam. */
  body: string
  paper: string
  /** How many options each question has. */
  options: number
  mock: Pattern
  /** covered: this site has practice for it. */
  stages: { name: string; covered?: boolean; facts: string[] }[]
  topics: Topic[]
}

/** The first exam is the oldest. Links and saved data from before there were several exams belong to it. */
export const exams: Exam[] = [sebiGradeA, ibAcio]
/** Every exam's topics. Only for saving and syncing, because pages show one exam at a time. */
export const allTopics = exams.flatMap((e) => e.topics)

/** The exam in the address, such as /ib-acio/study. Changing exam loads the page again, so this never changes while a page is open. */
export const examInAddress = exams.find((e) => e.examId === location.pathname.split('/')[1])
const active = examInAddress ?? exams[0]
export const { exam, examId, subject, body, paper, options, mock, stages, topics } = active
/** Data saved before there were several exams has no exam id. */
export const isFirstExam = active === exams[0]
export const totalMarks = topics.reduce((sum, t) => sum + t.weightage, 0)
export const countOf = (topic: string, level: Level) => counts[topic]?.[level] ?? 0
export const topicCount = (topic: string) => LEVELS.reduce((sum, l) => sum + countOf(topic, l), 0)

/** Reading time in minutes, or undefined while the article is not written. */
export const minutesOf = (topic: string, detail: string) => study[topic]?.[detail]?.minutes
/** Ids of a sub-topic's questions, by level. */
export const questionIds = (topic: string, detail: string) => study[topic][detail].ids

const articles = import.meta.glob<string>('../data/articles/*/*.md', { query: '?raw', import: 'default' })
export const loadArticle = (topic: string, detail: string) => articles[`../data/articles/${topic}/${detail}.md`]?.() ?? Promise.resolve('')

// Each file becomes its own download, fetched only when that level is opened.
const files = import.meta.glob<{ default: Question[] }>('../data/questions/*/*.json')
export async function loadQuestions(topic: string, level: Level): Promise<Question[]> {
  const load = files[`../data/questions/${topic}/${level}.json`]
  return load ? (await load()).default : []
}
