import { foundation } from '../lib/foundation'

export function Logo({ subtitle = 'অ্যাডমিন প্যানেল' }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3.5 text-white">
      <svg viewBox="0 0 44 44" aria-hidden="true" className="size-12">
        <rect width="44" height="44" rx="10" className="fill-brand" />
        <g fill="none" className="stroke-gold" strokeWidth="1.6">
          <rect x="13" y="13" width="18" height="18" />
          <rect x="13" y="13" width="18" height="18" transform="rotate(45 22 22)" />
        </g>
        <circle cx="22" cy="22" r="2.5" className="fill-gold" />
      </svg>
      <div className="leading-snug">
        <div className="font-serif text-[22px] font-bold">{foundation.name}</div>
        <div className="text-sm text-gold">{subtitle}</div>
      </div>
    </div>
  )
}
