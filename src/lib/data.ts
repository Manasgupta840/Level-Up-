import counts from 'virtual:question-counts'
import syllabus from '../data/syllabus.json'

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]
export const LEVEL_NAME: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export type Topic = { id: string; name: string; weightage: number; details: string[]; /** Shown above the questions. */ note?: string; noteTitle?: string; /** Data that questions marked `tables` refer to. */ tables?: string; tablesTitle?: string }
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

/** `mock` is the pattern of the real paper: penalty is the share of a question's marks lost, cutoff the share needed. */
export const { exam, paper, mock } = syllabus
export const topics: Topic[] = syllabus.topics
export const totalMarks = topics.reduce((sum, t) => sum + t.weightage, 0)
export const countOf = (topic: string, level: Level) => counts[topic]?.[level] ?? 0
export const topicCount = (topic: string) => LEVELS.reduce((sum, l) => sum + countOf(topic, l), 0)

// Each file becomes its own download, fetched only when that level is opened.
const files = import.meta.glob<{ default: Question[] }>('../data/questions/*/*.json')
export async function loadQuestions(topic: string, level: Level): Promise<Question[]> {
  const load = files[`../data/questions/${topic}/${level}.json`]
  return load ? (await load()).default : []
}
