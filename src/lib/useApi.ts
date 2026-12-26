import { useCallback, useEffect, useState } from 'react'
import { api, asApiError, type ApiError } from '@libraries/api'

export type Loadable<T> = { status: 'loading' } | { status: 'error'; error: ApiError } | { status: 'ready'; data: T }

/** Loads an API path, again whenever the path changes, and on demand after something was saved. */
export function useApi<T>(path: string): { state: Loadable<T>; reload: () => void } {
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<{ path: string; state: Loadable<T> } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api.get<T>(path, controller.signal).then(
      (data) => setResult({ path, state: { status: 'ready', data } }),
      (error: unknown) => {
        if (!controller.signal.aborted) setResult({ path, state: { status: 'error', error: asApiError(error) } })
      },
    )
    return () => controller.abort()
  }, [path, round])

  const reload = useCallback(() => setRound((current) => current + 1), [])
  // While reloading the same path the old rows stay on screen.
  return { state: result?.path === path ? result.state : { status: 'loading' }, reload }
}
