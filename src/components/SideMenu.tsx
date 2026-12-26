import { useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import type { SessionUser } from '@libraries/types'
import { menuGroupsFor, type MenuGroup } from '@components/menu'

const ROW = 'rounded-lg px-3.5 py-2.5 text-base'

function MenuLink({ to, label, onOpen }: { to: string; label: string; onOpen: () => void }) {
  return <NavLink to={to} end={to === '/'} onClick={onOpen} className={({ isActive }) => `${ROW} ${isActive ? 'bg-brand font-semibold' : 'hover:bg-white/10'}`}>{label}</NavLink>
}

function Group({ group, isOpen, isCurrent, onToggle, onOpen }: { group: MenuGroup; isOpen: boolean; isCurrent: boolean; onToggle: () => void; onOpen: () => void }) {
  const id = useId()
  return (
    <div>
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={onToggle} className={`flex w-full items-center justify-between gap-3 text-left hover:bg-white/10 ${ROW} ${isCurrent ? 'font-semibold text-gold' : ''}`}>
        {group.label}
        <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 shrink-0 fill-none stroke-current stroke-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}><path d="M2 4l4 4 4-4" /></svg>
      </button>
      <div id={id} hidden={!isOpen} className="mt-1 ml-3.5 border-l border-white/15 pl-2">
        <div className="flex flex-col gap-1">{group.items.map(({ to, label }) => <MenuLink key={to} to={to} label={label} onOpen={onOpen} />)}</div>
      </div>
    </div>
  )
}

/** One group is open at a time: the one of the current page, until the person opens another. A group of one is a plain link. */
export function SideMenu({ user, onOpen }: { user: SessionUser; onOpen: () => void }) {
  const { pathname } = useLocation()
  const [choice, setChoice] = useState<{ pathname: string; label: string | null } | null>(null)
  const groups = menuGroupsFor(user)
  const current = groups.find(({ items }) => items.some(({ to }) => pathname === to || pathname.startsWith(`${to}/`)))?.label ?? null
  const open = choice?.pathname === pathname ? choice.label : current

  return groups.map((group) =>
    group.items.length === 1 ? (
      <MenuLink key={group.label} to={group.items[0].to} label={group.items[0].label} onOpen={onOpen} />
    ) : (
      <Group key={group.label} group={group} isOpen={open === group.label} isCurrent={current === group.label} onToggle={() => setChoice({ pathname, label: open === group.label ? null : group.label })} onOpen={onOpen} />
    ),
  )
}
