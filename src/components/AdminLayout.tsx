import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { asApiError } from '../lib/api'
import { publicSiteUrl } from '../lib/foundation'
import type { SessionUser } from '../lib/types'
import { useSession } from '../session/context'
import { Logo } from './Logo'
import { MENU } from './menu'
import { Button, ErrorNotice } from './ui'

export function AdminLayout({ user }: { user: SessionUser }) {
  const { signOut } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const items = MENU.filter(({ permission }) => user.permissions.includes(permission))

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-5 bg-brand-deep p-5 text-white print:hidden">
        <div className="flex items-center justify-between gap-3">
          <NavLink to="/"><Logo /></NavLink>
          <Button variant="outline" size="small" className="lg:hidden" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>মেনু</Button>
        </div>
        <nav aria-label="অ্যাডমিন মেনু" className={`flex-col gap-1 lg:flex ${isOpen ? 'flex' : 'hidden'}`}>
          {items.map(({ to, label }) => (
            <NavLink key={to} to={to} onClick={() => setIsOpen(false)} className={({ isActive }) => `rounded-lg px-3.5 py-2.5 text-base ${isActive ? 'bg-brand font-semibold' : 'hover:bg-white/10'}`}>{label}</NavLink>
          ))}
          <a href={publicSiteUrl} className="mt-4 border-t border-white/15 px-3.5 pt-4 text-sm text-gold">← ওয়েবসাইটে ফিরুন</a>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-end gap-4 border-b border-line bg-white px-5 py-3 sm:px-8 print:hidden">
          <div className="text-right leading-tight"><div className="text-[15px] font-semibold">{user.full_name ?? user.mobile}</div><div className="text-sm text-muted">{user.role_name}</div></div>
          <Button variant="chip" size="small" onClick={() => void signOut().catch((caught: unknown) => setError(asApiError(caught).message))}>লগআউট</Button>
        </header>
        <main className="flex flex-col gap-6 px-5 py-8 sm:px-8 print:p-0">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
