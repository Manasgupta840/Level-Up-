import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SyncStatus } from './cloud'
import { accountsEnabled, aiEnabled } from './firebaseConfig'
import { getState } from './store'

type Cloud = typeof import('./cloud')
export type AccountUser = { name: string; email: string }
type Account = {
  /** loading: a returning student is being signed in */
  status: 'loading' | 'guest' | 'signed-in'
  user: AccountUser | null
  sync: SyncStatus
  loadCloud: () => Promise<Cloud>
}

const Ctx = createContext<Account | null>(null)

export function AccountProvider({ children }: { children: ReactNode }) {
  const returning = accountsEnabled && !!getState().owner
  const [status, setStatus] = useState<Account['status']>(returning ? 'loading' : 'guest')
  const [user, setUser] = useState<AccountUser | null>(null)
  const [sync, setSync] = useState<SyncStatus>('saved')
  const loading = useRef<Promise<Cloud> | null>(null)

  const loadCloud = useCallback(() => {
    loading.current ??= import('./cloud').then(
      (cloud) => {
        cloud.start({
          user: (u) => {
            setUser(u ? { name: u.displayName ?? '', email: u.email ?? '' } : null)
            setStatus(u ? 'signed-in' : 'guest')
          },
          sync: setSync,
        })
        return cloud
      },
      (e) => {
        loading.current = null // Allow another try after a network problem.
        setStatus('guest')
        throw e
      },
    )
    return loading.current
  }, [])

  useEffect(() => {
    if (returning) loadCloud().catch(() => {})
  }, [returning, loadCloud])

  return <Ctx value={{ status, user, sync, loadCloud }}>{children}</Ctx>
}

export function useAccount() {
  const account = useContext(Ctx)
  if (!account) throw new Error('useAccount needs AccountProvider')
  return account
}

/** Whether to show the AI. Guests never see it. A returning student sees it at once, so the tabs do not move after sign-in. */
export const useAiVisible = () => useAccount().status !== 'guest' && aiEnabled
