import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { toast } from 'react-toastify'
import { asApiError } from '@libraries/api'
import type { SessionUser } from '@libraries/types'
import { useSession } from '@sessions/context'
import { Logo } from '@components/Logo'
import { SideMenu } from '@components/SideMenu'
import { Button } from '@components/ui'
import { UserMenu } from '@components/UserMenu'

export function AdminLayout({ user }: { user: SessionUser }) {
  const { signOut } = useSession()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr] print:block">
      <aside className="flex flex-col gap-5 bg-brand-deep p-5 text-white lg:sticky lg:top-0 lg:h-dvh print:hidden">
        <div className="flex items-center justify-between gap-3">
          <NavLink to="/"><Logo /></NavLink>
          <Button variant="outline" size="small" className="lg:hidden" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>মেনু</Button>
        </div>
        <nav aria-label="অ্যাডমিন মেনু" className={`flex-col gap-1 scheme-dark lg:-m-1 lg:flex lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:scroll-p-1 lg:p-1 ${isOpen ? 'flex' : 'hidden'}`}>
          <SideMenu user={user} onOpen={() => setIsOpen(false)} />
        </nav>
        <div className={`-mx-5 -mb-5 border-t border-white/15 lg:block ${isOpen ? 'block' : 'hidden'}`}>
          <UserMenu user={user} onSignOut={() => void signOut().catch((caught: unknown) => toast.error(asApiError(caught).message))} />
        </div>
      </aside>
      <div className="min-w-0">
        <main className="flex flex-col gap-6 px-5 py-8 sm:px-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
