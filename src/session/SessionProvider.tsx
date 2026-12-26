import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, asApiError, SESSION_ENDED } from '@libraries/api'
import type { Data, SessionUser } from '@libraries/types'
import { SessionContext } from '@sessions/context'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>()

  useEffect(() => {
    // An answer to a sign-in that happened meanwhile wins over this first question.
    const settle = (found: SessionUser | null) => setUser((current) => (current === undefined ? found : current))
    api.get<Data<SessionUser>>('/admin/auth/me').then(
      ({ data }) => settle(data),
      () => settle(null),
    )
  }, [])

  useEffect(() => {
    const end = () => setUser(null)
    window.addEventListener(SESSION_ENDED, end)
    return () => window.removeEventListener(SESSION_ENDED, end)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await api.post('/admin/auth/logout')
    } catch (error) {
      // 401: the session had ended already, which is what we want.
      if (asApiError(error).status !== 401) throw error
    }
    setUser(null)
  }, [])

  const session = useMemo(() => ({ user, setUser, signOut }), [user, signOut])
  return <SessionContext value={session}>{children}</SessionContext>
}
