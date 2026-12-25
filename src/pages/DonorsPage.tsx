import { useState } from 'react'
import { Form } from '../components/Form'
import { Async, Badge, PageTitle, Pagination, Panel, Table, Tabs, TextField, TextLink } from '../components/ui'
import { bn, date, money } from '../lib/format'
import type { Page, UserRow } from '../lib/types'
import { useApi } from '../lib/useApi'

const FILTERS = [
  { value: '', label: 'সব' }, { value: 'role=donor', label: 'দাতা' }, { value: 'role=member', label: 'সদস্য' }, { value: 'role=admin', label: 'অ্যাডমিন' }, { value: 'claimed=0', label: 'চালু হয়নি' },
] as const

export function DonorsPage({ maySeeIncome }: { maySeeIncome: boolean }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { state } = useApi<Page<UserRow>>(`/admin/users?page=${page}&search=${encodeURIComponent(search)}&${filter}`)
  return (
    <>
      <PageTitle title="সদস্য ও দাতা" text="নতুন নম্বর থেকে দান এলে দাতা নিজে থেকেই তৈরি হয়; মালিক পরে SMS কোড দিয়ে অ্যাকাউন্ট চালু করেন" />
      <Panel>
        <Form submitLabel="খুঁজুন" onSubmit={async (values) => { setSearch(String(values.get('search'))); setPage(1) }}>
          <div className="max-w-md"><TextField label="নাম বা মোবাইল নম্বর" name="search" required={false} /></div>
        </Form>
        <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1) }} />
        <Async state={state}>
          {({ data, meta }) => (
            <>
              <Table head={['নাম', 'মোবাইল', 'রোল', 'অ্যাকাউন্ট', 'মোট দান', 'সর্বশেষ', '']} empty={data.length === 0}>
                {data.map((user) => (
                  <tr key={user.id}>
                    <td>{user.full_name ?? '—'}</td>
                    <td>{user.mobile}</td>
                    <td>{user.role_name}</td>
                    <td><Badge tone={user.is_claimed ? 'good' : 'wait'}>{user.is_claimed ? 'চালু' : 'চালু হয়নি'}</Badge></td>
                    <td>{money(user.total_given)}<div className="text-sm text-muted">{bn(user.donations)}টি</div></td>
                    <td>{user.last_donation_on ? date(user.last_donation_on) : '—'}</td>
                    <td>{maySeeIncome && user.donations > 0 && <TextLink to={`/incomes?donor_id=${user.id}`}>দান দেখুন →</TextLink>}</td>
                  </tr>
                ))}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
