import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAccount } from '../lib/account'

const SYNC_TEXT = {
  saving: 'Saving your progress…',
  saved: 'All your progress and notes are saved to your account.',
  failed: 'Your latest answers or notes are not saved to your account yet. They are safe in this browser.',
}

export function Account() {
  const { status, user, sync, loadCloud } = useAccount()
  const [step, setStep] = useState<'none' | 'unsaved' | 'delete'>('none')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    document.title = 'Your account | Level Up'
  }, [])

  if (status === 'loading') return <p role="status" className="text-muted">Loading your account…</p>
  if (!user) return <Navigate replace to="/" />

  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      const code = (e as { code?: string })?.code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request')
        setError(code === 'auth/user-mismatch' ? 'That is a different Google account. Choose the one you signed in with.' : failure)
    } finally {
      setBusy(false)
    }
  }
  const signOut = (force: boolean) =>
    run(async () => {
      if (!(await (await loadCloud()).signOut(force))) setStep('unsaved')
    }, 'Could not sign you out. Please try again.')

  const plain = 'min-h-11 rounded-md border border-control px-5 font-semibold hover:bg-sunken disabled:opacity-60'
  const danger = 'min-h-11 rounded-md bg-wrong px-5 font-semibold text-surface hover:opacity-90 disabled:opacity-60'

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">Your account</h1>
      <p className="mt-4 text-lg font-semibold">{user.name}</p>
      <p className="text-muted [overflow-wrap:anywhere]">{user.email}</p>

      <p role="status" className={`mt-5 ${sync === 'failed' ? 'font-medium text-wrong' : 'text-muted'}`}>{SYNC_TEXT[sync]}</p>
      {sync === 'failed' && (
        <button type="button" onClick={() => loadCloud().then((c) => c.retry())} className={`mt-2 ${plain}`}>Save now</button>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link to="/progress" className="inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand hover:opacity-90">See my progress</Link>
        <button type="button" disabled={busy} onClick={() => signOut(false)} className={plain}>Sign out</button>
      </div>
      <p className="mt-2 text-sm text-muted">Signing out removes your progress and notes from this browser. They stay in your account.</p>

      <p className="mt-6">Choose whether other students see your name and score on the <Link to="/leaderboard" className="font-semibold text-brand underline">leaderboard</Link>.</p>

      {step === 'unsaved' && (
        <div role="alert" className="mt-4 rounded-lg border border-wrong p-4">
          <p className="font-semibold">Some answers or notes are not saved to your account.</p>
          <p>Connect to the internet and try again, or you will lose them.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep('none')} className={plain}>Stay signed in</button>
            <button type="button" disabled={busy} onClick={() => signOut(true)} className={danger}>Sign out and lose them</button>
          </div>
        </div>
      )}

      <section aria-labelledby="delete" className="mt-10 border-t border-line pt-6">
        <h2 id="delete" className="text-xl font-bold">Delete account</h2>
        <p className="mt-1 text-muted">This permanently deletes your account, all saved progress, your notes and your place on the leaderboard. It cannot be undone.</p>
        {step === 'delete' ? (
          <div className="mt-4">
            <p>Google will ask you to confirm it is you.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" autoFocus onClick={() => setStep('none')} className={plain}>Keep my account</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => run(async () => (await loadCloud()).deleteAccount(), 'Your account could not be deleted. Check your internet connection and try again.')}
                className={danger}
              >
                Delete permanently
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setStep('delete')} className="mt-3 min-h-11 font-semibold text-wrong hover:underline">Delete my account</button>
        )}
      </section>
      <p role="alert" className="mt-4 font-medium text-wrong empty:hidden">{error}</p>
    </div>
  )
}
