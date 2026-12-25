import { useId, type ComponentProps, type ReactNode } from 'react'

const BUTTON = 'rounded-full px-7 py-3 text-center font-semibold transition-colors disabled:opacity-50'
const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  outline: 'border border-white text-white hover:bg-white/10',
}

export function Button({ variant = 'primary', className = '', ...props }: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return <button type="button" className={`${BUTTON} ${VARIANTS[variant]} ${className}`} {...props} />
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5 rounded-2xl bg-white p-8">{children}</div>
}

export function TextField({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
      <input id={id} required className="w-full rounded-xl border border-field bg-white px-3.5 py-2.5 text-base placeholder:text-field" {...props} />
    </div>
  )
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-brand bg-rose-soft px-4 py-3 text-base text-brand-dark">{children}</div>
}
