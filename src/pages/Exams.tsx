import { useEffect } from 'react'
import { Link, Outlet } from 'react-router'
import { ThemeToggle } from '../components/Layout'
import { exams, topicCount } from '../lib/data'

/** The frame of the pages outside any exam. */
export function ExamsLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface [@media(height<30rem)]:static">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <Link to="/" className="flex min-h-11 items-center gap-2.5 text-lg font-bold">
            <img src="/favicon.svg" alt="" className="size-7" />
            Level Up
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted sm:px-6">
          <Link to="/privacy" className="underline">Privacy</Link>. Level Up is an independent practice site and is not affiliated with any exam body.
        </p>
      </footer>
    </div>
  )
}

export function Exams() {
  useEffect(() => {
    document.title = 'Level Up: choose your exam'
  }, [])
  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">Which exam are you preparing for?</h1>
      <p className="mt-3 text-lg text-muted">Each exam has its own syllabus, questions, mock tests and results. You can change exam at any time.</p>
      <ul className="mt-8 grid gap-5 md:grid-cols-2">
        {exams.map((e) => {
          const questions = e.topics.reduce((n, t) => n + topicCount(t.id), 0)
          return (
            <li key={e.examId} className="relative flex flex-col rounded-lg border border-control bg-surface p-5 hover:border-brand hover:bg-brand-soft sm:p-6">
              <h2 className="text-2xl font-bold">
                {/* A normal link, because each exam loads as its own site. It covers the whole card. */}
                <a href={`/${e.examId}`} className="after:absolute after:inset-0 after:rounded-lg">{e.exam}</a>
              </h2>
              <p className="mt-1 text-muted">{e.paper}</p>
              <p className="mt-4">{e.topics.map((t) => t.name.replace(/ \(.*/, '')).join(', ')}</p>
              <p className="mt-4 text-sm text-muted tabular-nums">
                {questions.toLocaleString('en-IN')} practice questions. Full mock: {e.mock.questions} questions in {e.mock.minutes} minutes.
              </p>
              <span aria-hidden className="mt-5 inline-flex min-h-11 items-center self-start rounded-md bg-brand px-5 font-semibold text-on-brand">Open {e.exam}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}
