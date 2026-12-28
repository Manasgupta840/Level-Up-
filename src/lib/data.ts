import counts from 'virtual:question-counts'
import study from 'virtual:study'
import syllabus from '../data/syllabus.json'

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

/** `mock` is the pattern of the real paper: penalty is the share of a question's marks lost, cutoff the share needed, `topic` a shorter paper on one topic. */
/** The exam id is permanent, because the leaderboard is stored under it. */
export const { exam, examId, paper, mock } = syllabus
export const topics: Topic[] = syllabus.topics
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
