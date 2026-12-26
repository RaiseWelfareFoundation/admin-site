import { Link } from 'react-router'
import { LedgerTable } from '@components/LedgerTable'
import { menuFor } from '@components/menu'
import { Stats } from '@components/Stats'
import { Async, Badge, PageTitle, Panel, Table, TextLink } from '@components/ui'
import { bn, money, STATUS_LABEL } from '@libraries/format'
import type { Dashboard, Data, SessionUser } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function Lines({ lines }: { lines: [string, string][] }) {
  return (
    <dl className="flex flex-col">
      {lines.map(([label, amount]) => <div key={label} className="flex justify-between gap-4 border-b border-line py-2.5"><dt>{label}</dt><dd className="font-semibold whitespace-nowrap">{money(amount)}</dd></div>)}
    </dl>
  )
}

function Summary({ user }: { user: SessionUser }) {
  const { state } = useApi<Data<Dashboard>>('/admin/dashboard')
  const linkIf = (permission: string, to: string) => (user.permissions.includes(permission) ? to : undefined)
  return (
    <Async state={state}>
      {({ data: { collected, spent, position, held, waiting, accounts, operating, projects, recent } }) => (
        <>
          <Stats stats={[
            { label: 'মোট সংগ্রহ', value: money(collected) }, { label: 'মোট ব্যয়', value: money(spent), note: 'রিলিজ − ফেরত' }, { label: 'অ্যাকাউন্টে আছে', value: money(position.cash_in_accounts), note: 'সংগ্রহ − ব্যয়' },
          ]} />
          <Stats stats={[
            { label: 'যাচাইয়ের অপেক্ষায় দান', value: `${bn(waiting.payments)}টি`, to: linkIf('payment.verify', '/payments') },
            { label: 'অনুমোদনের অপেক্ষায় রিকোজিশন', value: `${bn(waiting.requisitions)}টি`, to: linkIf('requisition.view', '/requisitions') },
            { label: 'বিবরণ বাকি আছে এমন রিলিজ', value: `${bn(waiting.unexplained)}টি`, to: linkIf('expense.view', '/expenses') },
          ]} />
          <div className="grid items-start gap-6 xl:grid-cols-3">
            <Panel title="ফান্ড এখন কোথায়"><Lines lines={[...accounts.map(({ name, balance }): [string, string] => [name, balance]), [`ব্যক্তির কাছে (${bn(held.logs)}টি লগ, ফান্ডে আসেনি)`, held.amount]]} /></Panel>
            <Panel title="মুক্ত ও সীমাবদ্ধ তহবিল">
              <Lines lines={[['অ্যাকাউন্টে মোট টাকা', position.cash_in_accounts], ['সীমাবদ্ধ তহবিলের জন্য আলাদা', position.reserved_restricted], ['অন্য প্রকল্প খরচ করতে পারবে', position.free_cash], ['প্রকল্পের মোট ঘাটতি', position.deficit_total]]} />
            </Panel>
            {operating && <Panel title="পরিচালনা তহবিল (১৫%)"><Lines lines={[['প্রকল্প থেকে ধার্য', operating.overhead_received], ['সরাসরি অনুদান', operating.income], ['পরিচালনা ব্যয়', operating.spent], ['অবশিষ্ট', operating.available]]} /></Panel>}
          </div>
          <Panel title="চলমান ও আসন্ন প্রকল্প">
            <Table head={['প্রকল্প', 'অবস্থা', 'বাজেট', 'সংগৃহীত', 'ব্যয়', 'ব্যয়যোগ্য']} empty={projects.length === 0}>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>{user.permissions.includes('project.view') ? <TextLink to={`/projects/${project.id}`}>{project.title}</TextLink> : project.title}</td>
                  <td><Badge tone={project.status === 'ongoing' ? 'good' : 'wait'}>{STATUS_LABEL[project.status]}</Badge></td>
                  <td>{money(project.budget)}</td><td>{money(project.income)}</td><td>{money(project.spent)}</td>
                  <td className={project.available.startsWith('-') ? 'font-semibold text-brand' : ''}>{money(project.available)}</td>
                </tr>
              ))}
            </Table>
          </Panel>
          <Panel title="সাম্প্রতিক এন্ট্রি"><LedgerTable lines={recent} linked={user.permissions.includes('ledger.view')} /></Panel>
        </>
      )}
    </Async>
  )
}

export function HomePage({ user }: { user: SessionUser }) {
  return (
    <>
      <PageTitle title="ড্যাশবোর্ড" text={`আসসালামু আলাইকুম${user.full_name ? `, ${user.full_name}` : ''}`} />
      {user.permissions.includes('report.view') ? <Summary user={user} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {menuFor(user).map(({ to, label }) => (
            <Link key={to} to={to} className="rounded-2xl border border-line bg-white p-6 font-semibold text-brand hover:shadow-lg">{label} →</Link>
          ))}
        </div>
      )}
    </>
  )
}
