import { useState } from 'react'
import { Logo } from '../components/Logo'
import { Button, ErrorNotice } from '../components/ui'
import { asApiError } from '../lib/api'
import type { SessionUser } from '../lib/types'
import { useSession } from '../session/context'

/** Placeholder until the admin pages are built: shows who is signed in. */
export function HomePage({ user }: { user: SessionUser }) {
  const { signOut } = useSession()
  const [error, setError] = useState<string | null>(null)
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 bg-brand-deep px-5 py-4 sm:px-8">
        <Logo />
        <Button variant="outline" onClick={() => void signOut().catch((caught: unknown) => setError(asApiError(caught).message))}>লগআউট</Button>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-5 py-12 sm:px-8">
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <h1 className="text-3xl">আসসালামু আলাইকুম{user.full_name && `, ${user.full_name}`}</h1>
        <p>ভূমিকা: <strong>{user.role_name}</strong></p>
        <p className="text-muted">হিসাব ও ব্যবস্থাপনার পাতাগুলো পরের ধাপে এখানে যোগ হবে।</p>
      </main>
    </>
  )
}
