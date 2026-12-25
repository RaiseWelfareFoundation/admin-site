import { Link } from 'react-router'

interface Stat {
  label: string
  value: string
  note?: string
  to?: string
}

export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ label, value, note, to }) => {
        const body = (
          <>
            <div className="text-sm text-muted">{label}</div>
            <div className="font-serif text-2xl font-bold text-brand">{value}</div>
            {note && <div className="text-sm text-muted">{note}</div>}
          </>
        )
        const box = 'rounded-2xl border border-line bg-white p-5'
        return to ? <Link key={label} to={to} className={`${box} hover:shadow-lg`}>{body}</Link> : <div key={label} className={box}>{body}</div>
      })}
    </div>
  )
}
