import { Link } from 'react-router'
import { MENU } from '../components/menu'
import { PageTitle } from '../components/ui'
import type { SessionUser } from '../lib/types'

export function HomePage({ user }: { user: SessionUser }) {
  return (
    <>
      <PageTitle title="ড্যাশবোর্ড" text={`আসসালামু আলাইকুম${user.full_name ? `, ${user.full_name}` : ''}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MENU.filter(({ permission }) => user.permissions.includes(permission)).map(({ to, label }) => (
          <Link key={to} to={to} className="rounded-2xl border border-line bg-white p-6 font-semibold text-brand hover:shadow-lg">{label} →</Link>
        ))}
      </div>
    </>
  )
}
