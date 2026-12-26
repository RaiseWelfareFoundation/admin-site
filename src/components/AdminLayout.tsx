import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { asApiError } from '@libraries/api'
import { publicSiteUrl } from '@libraries/foundation'
import type { SessionUser } from '@libraries/types'
import { useSession } from '@sessions/context'
import { Logo } from '@components/Logo'
import { SideMenu } from '@components/SideMenu'
import { Button, ErrorNotice } from '@components/ui'
import { UserMenu } from '@components/UserMenu'

export function AdminLayout({ user }: { user: SessionUser }) {
  const { signOut } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-5 bg-brand-deep p-5 text-white print:hidden">
        <div className="flex items-center justify-between gap-3">
          <NavLink to="/"><Logo /></NavLink>
          <Button variant="outline" size="small" className="lg:hidden" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>মেনু</Button>
        </div>
        <nav aria-label="অ্যাডমিন মেনু" className={`flex-col gap-1 lg:flex ${isOpen ? 'flex' : 'hidden'}`}>
          <SideMenu user={user} onOpen={() => setIsOpen(false)} />
          <a href={publicSiteUrl} className="mt-4 border-t border-white/15 px-3.5 pt-4 text-sm text-gold">← ওয়েবসাইটে ফিরুন</a>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-end gap-4 border-b border-line bg-white px-5 py-3 sm:px-8 print:hidden">
          <UserMenu user={user} onSignOut={() => void signOut().catch((caught: unknown) => setError(asApiError(caught).message))} />
        </header>
        <main className="flex flex-col gap-6 px-5 py-8 sm:px-8 print:p-0">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
