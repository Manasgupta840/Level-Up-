import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAccount, useAiVisible } from '../lib/account'
import { body, exam } from '../lib/data'
import { accountsEnabled } from '../lib/firebaseConfig'

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(next)
        try {
          localStorage.setItem('levelup:theme', next)
        } catch {
          // Storage is blocked. The theme still changes for this visit.
        }
      }}
      aria-label={next === 'dark' ? 'Dark theme' : 'Light theme'}
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-3 font-medium hover:bg-sunken"
    >
      <svg aria-hidden viewBox="0 0 20 20" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {next === 'dark' ? (
          <path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5z" />
        ) : (
          <path d="M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 1.5v1.5M10 17v1.5M1.5 10H3M17 10h1.5M4 4l1 1M15 15l1 1M4 16l1-1M15 5l1-1" />
        )}
      </svg>
      <span className="hidden sm:inline lg:hidden">{next === 'dark' ? 'Dark theme' : 'Light theme'}</span>
    </button>
  )
}

function AccountLink() {
  const { status, user, sync } = useAccount()
  const { pathname, search } = useLocation()
  // While developing, the link also shows before Firebase is connected.
  if (!accountsEnabled && !import.meta.env.DEV) return null
  if (status === 'loading') return <span role="status" aria-label="Signing in" className="ml-1 size-9 rounded-full bg-sunken" />
  if (user)
    return (
      <Link to="/account" aria-label={`Your account${sync === 'failed' ? ', some answers are not saved' : ''}`} className="relative ml-1 grid size-11 place-items-center rounded-full">
        <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand font-bold text-on-brand">{(user.name || user.email || '?')[0].toUpperCase()}</span>
        {sync === 'failed' && <span className="absolute top-0.5 right-0.5 size-3 rounded-full border-2 border-surface bg-wrong" />}
      </Link>
    )
  return (
    <Link to="/sign-in" state={{ from: pathname === '/sign-in' ? '/' : pathname + search }} className="ml-1 flex min-h-11 items-center rounded-md border border-control px-3 font-semibold whitespace-nowrap hover:bg-sunken">
      Sign in
    </Link>
  )
}

const tab = ({ isActive }: { isActive: boolean }) =>
  `min-h-11 items-center rounded-md px-1.5 text-[0.9rem] font-medium whitespace-nowrap sm:px-3 sm:text-base ${isActive ? 'bg-brand-soft text-brand' : 'hover:bg-sunken'}`

export function Layout() {
  const { user } = useAccount()
  const aiVisible = useAiVisible()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:z-30 focus:bg-surface focus:p-3">Skip to content</a>
      {/* Its height is --header in index.css. */}
      <header data-tabs className="sticky top-0 z-20 border-b border-line bg-surface [@media(height<30rem)]:static">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-1.5 sm:px-6">
          <Link to="/" className="flex min-h-11 items-center gap-2.5 text-lg font-bold">
            <img src="/favicon.svg" alt="" className="size-7" />
            Level Up
          </Link>
          {/* On phones and tablets the tabs get their own row. On phones only the logo leads home. */}
          <nav aria-label="Main" className="order-last flex w-full items-center justify-between overflow-x-auto sm:justify-start sm:gap-1 lg:order-none lg:mr-1 lg:ml-auto lg:w-auto">
            <NavLink to="/" end className={(s) => `hidden sm:flex ${tab(s)}`}>Home</NavLink>
            <NavLink to="/study" className={(s) => `flex ${tab(s)}`}>Study</NavLink>
            {aiVisible && <NavLink to="/ai" className={(s) => `flex ${tab(s)}`}>AI</NavLink>}
            <NavLink to="/mock-test" aria-label="Mock test" className={(s) => `flex ${tab(s)}`}>Mock<span className="hidden sm:inline">&nbsp;test</span></NavLink>
            <NavLink to="/saved" className={(s) => `flex ${tab(s)}`}>Saved</NavLink>
            <NavLink to="/progress" className={(s) => `flex ${tab(s)}`}>Progress</NavLink>
            <NavLink to="/analytics" className={(s) => `flex ${tab(s)}`}>Analytics</NavLink>
            <NavLink to="/leaderboard" className={(s) => `flex ${tab(s)}`}>Leaderboard</NavLink>
          </nav>
          <div className="flex items-center">
            <ThemeToggle />
            <AccountLink />
          </div>
        </div>
      </header>
      {/* Scrolls away, to leave more room for the page. */}
      <div className="border-b border-line bg-surface">
        <p data-makes-room className="mx-auto flex max-w-6xl items-center gap-x-3 px-4 text-sm sm:px-6">
          <span className="font-semibold">{exam}</span>
          {/* A normal link, because each exam loads as its own site. */}
          <a href="/" className="inline-flex min-h-11 items-center font-medium text-brand underline">Change exam</a>
        </p>
      </div>
      <main id="main" tabIndex={-1} data-makes-room className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <p data-makes-room className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted sm:px-6">
          {user ? 'Your answers, saved questions and notes are kept in your account.' : 'Your answers, saved questions and notes are kept only in this browser.'} <Link to="/privacy" className="underline">Privacy</Link>. Level Up is an independent practice site and is not affiliated with {body}.
        </p>
      </footer>
    </div>
  )
}
