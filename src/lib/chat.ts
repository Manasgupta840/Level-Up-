import type { Passage } from './aiContext'

/* The conversation on the AI page. Kept in memory only, so it is gone after a reload or signing out. */

/** One question and its answer. */
export type Turn = {
  question: string
  /** The part of an article it is about. */
  passage?: Passage
  answer: string
  /** Sub-topics it is about, as "topic/sub-topic". */
  about: string[]
  /** The ones to show links for. A follow-up is still about the last sub-topic, but may have nothing to link. */
  links: string[]
  /** Why there is no complete answer. */
  problem?: string
}

let turns: Turn[] = []
export const getChat = () => turns
export const keepChat = (next: Turn[]) => {
  turns = next
}
export const forgetChat = () => {
  turns = []
}

const KEY = 'levelup:ai-agreed'
let agreed = '' // For this visit, when storage is blocked.
/** Whether this account has confirmed the age and privacy notice on this device. */
export function hasAgreed(uid: string) {
  try {
    return agreed === uid || localStorage.getItem(KEY) === uid
  } catch {
    return agreed === uid
  }
}
export function agree(uid: string) {
  agreed = uid
  try {
    localStorage.setItem(KEY, uid)
  } catch {
    // Storage is blocked. The choice still holds for this visit.
  }
}
