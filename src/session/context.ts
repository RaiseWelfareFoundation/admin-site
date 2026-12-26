import { createContext, useContext } from 'react'
import type { SessionUser } from '@libraries/types'

export interface Session {
  /** undefined while we are still asking the API */
  user: SessionUser | null | undefined
  setUser: (user: SessionUser | null) => void
  signOut: () => Promise<void>
}

export const SessionContext = createContext<Session | null>(null)

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession needs SessionProvider')
  return session
}
