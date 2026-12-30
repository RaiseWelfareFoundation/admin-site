import { useId, type ComponentProps, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { Loadable } from '@libraries/useApi'

const BUTTON = 'rounded-full text-center font-semibold transition-colors disabled:opacity-50'
const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  outline: 'border border-white text-white hover:bg-white/10',
  chip: 'border border-brand bg-white text-brand hover:bg-rose-soft',
}
const SIZES = { normal: 'px-7 py-3', small: 'px-4 py-1.5 text-sm' }

type ButtonProps = ComponentProps<'button'> & { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES }
export function Button({ variant = 'primary', size = 'normal', className = '', ...props }: ButtonProps) {
  return <button type="button" className={`${BUTTON} ${VARIANTS[variant]} ${SIZES[size]} ${className}`} {...props} />
}

export function TextLink({ className = '', ...props }: LinkProps) {
  return <Link className={`font-semibold text-brand hover:text-brand-dark ${className}`} {...props} />
}

/** Points to where the content will appear, and turns round once it is open. */
export function Chevron({ isUp }: { isUp: boolean }) {
  return <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 shrink-0 fill-none stroke-current stroke-2 transition-transform ${isUp ? 'rotate-180' : ''}`}><path d="M2 4l4 4 4-4" /></svg>
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5 rounded-2xl bg-white p-8">{children}</div>
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
      {title && <h2 className="text-xl">{title}</h2>}
      {children}
    </section>
  )
}

const INPUT = 'w-full rounded-xl border border-field bg-white px-3.5 py-2.5 text-base placeholder:text-field'

export function TextField({ label, hint, ...props }: ComponentProps<'input'> & { label: string; hint?: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
      <input id={id} required className={INPUT} aria-describedby={hint && `${id}-hint`} {...props} />
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function SelectField({ label, ...props }: ComponentProps<'select'> & { label: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
      <select id={id} className={INPUT} {...props} />
    </div>
  )
}

export function TextArea({ label, ...props }: ComponentProps<'textarea'> & { label: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
      <textarea id={id} rows={4} className={INPUT} {...props} />
    </div>
  )
}

export function Checkbox({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex items-center gap-2.5 text-[15px]">
      <input type="checkbox" value="1" className="size-5 accent-brand" {...props} />
      {label}
    </label>
  )
}

export function Fields({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-brand bg-rose-soft px-4 py-3 text-base text-brand-dark">{children}</div>
}

export function Badge({ tone, children }: { tone: 'good' | 'wait' | 'bad' | 'plain'; children: ReactNode }) {
  const tones = { good: 'bg-success-soft text-success', wait: 'bg-gold-soft text-gold-ink', bad: 'bg-rose-soft text-brand', plain: 'bg-line text-ink' }
  return <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
}

/** One grey line or box of a skeleton. */
export function Bar({ className = 'h-4' }: { className?: string }) {
  return <span className={`block max-w-full rounded-md bg-line ${className}`} />
}

/**
 * Stands in for content that is still loading. It takes its space at once but turns grey only after a moment, so a quick
 * answer never flickers. Only a screen reader is told in words.
 */
export function Loading({ isStill = false, children }: { isStill?: boolean; children: ReactNode }) {
  return (
    <div role="status" className="relative print:hidden">
      <span className="sr-only">লোড হচ্ছে…</span>
      <div aria-hidden="true" className="transition-opacity delay-200 duration-300 starting:opacity-0"><div className={isStill ? '' : 'motion-safe:animate-pulse'}>{children}</div></div>
    </div>
  )
}

/** A table or form inside a panel. */
export function SkeletonRows() {
  return (
    <div className="flex flex-col gap-5">
      <Bar className="h-10" />
      {[1, 2, 3, 4, 5].map((row) => <div key={row} className="flex gap-6"><Bar className="h-4 w-1/2" /><Bar className="h-4 w-1/4" /><Bar className="h-4 w-1/6" /></div>)}
    </div>
  )
}

export function Async<T>({ state, skeleton = <SkeletonRows />, children }: { state: Loadable<T>; skeleton?: ReactNode; children: (data: T) => ReactNode }) {
  switch (state.status) {
    case 'loading':
      return <Loading>{skeleton}</Loading>
    case 'error':
      return <ErrorNotice>{state.error.message}</ErrorNotice>
    case 'ready':
      return children(state.data)
  }
}

export function PageTitle({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <title>{`${title} – অ্যাডমিন`}</title>
      <div><h1 className="text-3xl">{title}</h1><p className="text-base text-muted">{text}</p></div>
      {children}
    </div>
  )
}

export function Tabs<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button key={option.value} size="small" variant={option.value === value ? 'primary' : 'chip'} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</Button>
      ))}
    </div>
  )
}

export function Table({ head, empty, children }: { head: string[]; empty: boolean; children: ReactNode }) {
  if (empty) return <p className="text-muted">এখানে কিছু নেই।</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[15px] [&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-3 [&_td]:align-top [&_th]:px-3 [&_th]:py-2.5">
        <thead className="bg-rose-soft text-brand-dark"><tr>{head.map((title) => <th key={title} scope="col" className="whitespace-nowrap">{title}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Pagination({ page, lastPage, onChange }: { page: number; lastPage: number; onChange: (page: number) => void }) {
  if (lastPage <= 1) return null
  return (
    <nav aria-label="পাতা" className="flex justify-center gap-3">
      <Button size="small" variant="chip" disabled={page <= 1} onClick={() => onChange(page - 1)}>← আগের</Button>
      <Button size="small" variant="chip" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>পরের →</Button>
    </nav>
  )
}
