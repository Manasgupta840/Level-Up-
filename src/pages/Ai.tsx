import { useEffect } from 'react'
import { AiChat } from '../components/AiChat'
import { exam } from '../lib/data'

export function Ai() {
  useEffect(() => {
    document.title = 'AI study helper | Level Up'
  }, [])
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">AI study helper</h1>
      <p className="mt-2 mb-6 text-muted">Ask about your results or any topic in the {exam} syllabus.</p>
      <AiChat />
    </div>
  )
}
