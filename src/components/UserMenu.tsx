import { useEffect, useId, useRef, useState } from 'react'
import { version } from '../../package.json'
import type { SessionUser } from '@libraries/types'

/** First letters of the first and last name. Someone without a name gets the end of their number. */
function initials({ full_name, mobile }: SessionUser): string {
  const words = (full_name ?? '').split(/\s+/).filter(Boolean)
  if (words.length === 0) return mobile.slice(-2)
  return [words[0], ...(words.length > 1 ? words.slice(-1) : [])].map((word) => Array.from(word)[0]).join('').toUpperCase()
}

export function UserMenu({ user, onSignOut }: { user: SessionUser; onSignOut: () => void }) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) setIsOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" aria-label="আমার অ্যাকাউন্ট" aria-expanded={isOpen} aria-controls={id} onClick={() => setIsOpen(!isOpen)} className="flex size-11 items-center justify-center rounded-full bg-rose-soft font-semibold text-brand hover:bg-rose-bar">{initials(user)}</button>
      <div id={id} hidden={!isOpen} className="absolute top-full right-0 z-20 mt-2 w-72 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-xl border border-line bg-white shadow-lg">
        <div className="px-4 py-3">
          <div className="font-semibold wrap-anywhere">{user.full_name ?? user.mobile}</div>
          {(user.email ?? user.full_name) && <div className="text-sm wrap-anywhere text-muted">{user.email ?? user.mobile}</div>}
          <div className="text-sm text-muted">{user.role_name}</div>
        </div>
        <button type="button" onClick={onSignOut} className="flex w-full items-center gap-3 border-t border-line px-4 py-3 text-left text-base hover:bg-rose-soft">
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.6]"><path d="M8 3H4.5A1.5 1.5 0 0 0 3 4.5v11A1.5 1.5 0 0 0 4.5 17H8M13 6l4 4-4 4M17 10H8" /></svg>
          লগআউট
        </button>
        <div className="border-t border-line bg-cream px-4 py-2 text-sm text-muted">v{version}</div>
      </div>
    </div>
  )
}
