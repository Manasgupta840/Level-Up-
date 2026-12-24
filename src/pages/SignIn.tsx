import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAccount } from '../lib/account'
import { accountsEnabled } from '../lib/firebaseConfig'

function messageFor(e: unknown) {
  const code = (e as { code?: string })?.code ?? ''
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return ''
  if (code === 'auth/popup-blocked') return 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.'
  if (code === 'auth/network-request-failed') return 'Could not reach Google. Check your internet connection, then try again.'
  if (code === 'auth/unauthorized-domain') return 'Sign-in is not allowed from this web address yet. Add it to the authorized domains in Firebase.'
  return 'Sign-in did not work. Please try again.'
}

export function SignIn() {
  const { status, loadCloud } = useAccount()
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'

  useEffect(() => {
    document.title = 'Sign in | Level Up'
    if (!accountsEnabled) return
    // Loaded before the click: browsers block a pop-up that opens after a delay.
    let live = true
    loadCloud().then(
      () => live && setReady(true),
      () => live && setError('Sign-in could not be loaded. Check your internet connection.'),
    )
    return () => {
      live = false
    }
  }, [loadCloud, attempt])

  if (status === 'signed-in') return <Navigate replace to={from} />

  const signIn = async () => {
    setError('')
    if (!ready) return setAttempt((n) => n + 1)
    setBusy(true)
    try {
      await (await loadCloud()).signIn()
    } catch (e) {
      setError(messageFor(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-line bg-surface p-6 sm:mt-8 sm:p-8">
      <h1 className="text-2xl font-bold">Keep your progress on every device</h1>
      <p className="mt-3 text-muted">Sign in and your answers follow you to any phone or computer. Anything you have already done here is added to your account.</p>
      {accountsEnabled ? (
        <button
          type="button"
          onClick={signIn}
          disabled={busy || (!ready && !error)}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-control bg-white px-4 font-semibold text-[#1f1f1f] hover:bg-[#f2f4f8] disabled:cursor-wait disabled:opacity-60"
        >
          <svg aria-hidden viewBox="0 0 48 48" className="size-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          {busy ? 'Waiting for Google…' : 'Continue with Google'}
        </button>
      ) : (
        <p className="mt-6 rounded-md bg-brand-soft px-4 py-3 text-sm">Sign-in is not switched on yet. Follow docs/firebase-setup.md to connect Firebase.</p>
      )}
      <p role="alert" className="mt-3 font-medium text-wrong empty:hidden">{error}</p>
      <p className="mt-5 text-sm text-muted">
        We receive your name and email from Google, never your password. See the <Link to="/privacy" className="text-brand underline">privacy page</Link>.
      </p>
      <Link to={from} className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand hover:underline">Practise without signing in</Link>
    </div>
  )
}
