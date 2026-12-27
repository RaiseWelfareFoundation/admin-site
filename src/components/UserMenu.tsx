import { useEffect, useId, useRef, useState } from 'react'
import { version } from '../../package.json'
import type { SessionUser } from '@libraries/types'
import { Chevron } from '@components/ui'

function wordsOf(name: string | null): string[] {
  return (name ?? '').split(/\s+/).filter(Boolean)
}

/** Skips a short form in front, such as মো., মোঃ or ডা. Someone without a name gets their number. */
function firstName({ full_name, mobile }: SessionUser): string {
  const words = wordsOf(full_name)
  return words.find((word) => !['.', ':', 'ঃ'].some((mark) => word.endsWith(mark))) ?? words[0] ?? mobile
}

/** First letters of the first and last name. Someone without a name gets the end of their number. */
function initials({ full_name, mobile }: SessionUser): string {
  const words = wordsOf(full_name)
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
      <button ref={button} type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setIsOpen(!isOpen)} className="flex w-full items-center gap-3 px-5 py-3 text-left -outline-offset-2 hover:bg-white/10">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-soft font-semibold text-brand">{initials(user)}</span>
        <span className="sr-only">আমার অ্যাকাউন্ট</span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-base font-semibold wrap-anywhere">স্বাগতম, {firstName(user)}</span>
          <span className="block text-sm text-rose-text">v{version}</span>
        </span>
        <Chevron isUp={!isOpen} />
      </button>
      <div id={id} hidden={!isOpen} className="absolute inset-x-0 bottom-full z-20 bg-brand-wine">
        <button type="button" onClick={onSignOut} className="flex w-full items-center gap-3 px-5 py-3 text-left text-base -outline-offset-2 hover:bg-white/10">
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.6]"><path d="M8 3H4.5A1.5 1.5 0 0 0 3 4.5v11A1.5 1.5 0 0 0 4.5 17H8M13 6l4 4-4 4M17 10H8" /></svg>
          লগআউট
        </button>
      </div>
    </div>
  )
}
