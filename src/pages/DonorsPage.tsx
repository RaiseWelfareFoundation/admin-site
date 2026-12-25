import { useState } from 'react'
import { Form } from '../components/Form'
import { Async, Badge, Button, Fields, PageTitle, Pagination, Panel, SelectField, Success, Table, Tabs, TextField, TextLink } from '../components/ui'
import { api } from '../lib/api'
import { toQuery } from '../lib/formData'
import { bn, date, money, today } from '../lib/format'
import type { Page, SessionUser, UserRow } from '../lib/types'
import { useApi } from '../lib/useApi'

const FILTERS = [
  { value: '', label: 'সব' }, { value: 'role=donor', label: 'দাতা' }, { value: 'role=member', label: 'সদস্য' }, { value: 'role=admin', label: 'অ্যাডমিন' },
  { value: 'role=auditor', label: 'নিরীক্ষক' }, { value: 'claimed=0', label: 'চালু হয়নি' },
] as const

const ROLES = [['donor', 'দাতা'], ['member', 'সদস্য'], ['admin', 'অ্যাডমিন'], ['auditor', 'নিরীক্ষক (শুধু দেখা)'], ['super_admin', 'সুপার অ্যাডমিন']]
/** The shared entry for gifts from nobody knows whom; it is not a person. */
const UNKNOWN_DONOR = '+8800000000000'
const STAFF = ['admin', 'auditor', 'super_admin']

/** Only the choices the API would accept from this person. */
function rolesFor(actor: SessionUser): string[][] {
  return ROLES.filter(([code]) => (code === 'super_admin' ? actor.role === 'super_admin' : !STAFF.includes(code) || actor.permissions.includes('role.manage')))
}

function RoleFields({ actor, user }: { actor: SessionUser; user?: UserRow }) {
  const [role, setRole] = useState(user?.role ?? 'member')
  return (
    <>
      <SelectField label="রোল" name="role" value={role} onChange={(event) => setRole(event.target.value)}>{rolesFor(actor).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</SelectField>
      {role === 'auditor' && <TextField label="প্রবেশের শেষ তারিখ" name="access_until" type="date" min={today()} defaultValue={user?.access_until ?? ''} />}
    </>
  )
}

function UserLine({ user, actor, onSaved }: { user: UserRow; actor: SessionUser; onSaved: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const mayChange = user.id !== actor.id && user.mobile !== UNKNOWN_DONOR && rolesFor(actor).some(([code]) => code === user.role)
  return (
    <>
      <tr>
        <td>{user.full_name ?? '—'}</td>
        <td>{user.mobile}</td>
        <td>{user.role_name}{user.access_until && <div className="text-sm text-muted">{date(user.access_until)} পর্যন্ত</div>}</td>
        <td>{user.status === 'suspended' ? <Badge tone="bad">স্থগিত</Badge> : <Badge tone={user.is_claimed ? 'good' : 'wait'}>{user.is_claimed ? 'চালু' : 'চালু হয়নি'}</Badge>}</td>
        <td>{money(user.total_given)}<div className="text-sm text-muted">{bn(user.donations)}টি</div></td>
        <td>{user.last_donation_on ? date(user.last_donation_on) : '—'}</td>
        <td><div className="flex flex-col items-start gap-2">
          {actor.permissions.includes('income.view') && user.donations > 0 && <TextLink to={`/incomes?donor_id=${user.id}`}>দান দেখুন →</TextLink>}
          {mayChange && <Button size="small" variant="chip" onClick={() => setIsOpen(!isOpen)}>রোল ও অবস্থা</Button>}
        </div></td>
      </tr>
      {isOpen && (
        <tr><td colSpan={7}>
          <Form submitLabel="সংরক্ষণ করুন" onCancel={() => setIsOpen(false)} onSubmit={async (values) => { await api.patch(`/admin/users/${user.id}`, toQuery(values)); setIsOpen(false); onSaved() }}>
            <Fields>
              <RoleFields actor={actor} user={user} />
              <SelectField label="অবস্থা" name="status" defaultValue={user.status}><option value="active">চালু</option><option value="suspended">স্থগিত (ঢুকতে পারবেন না)</option></SelectField>
            </Fields>
          </Form>
        </td></tr>
      )}
    </>
  )
}

export function DonorsPage({ user: actor }: { user: SessionUser }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const { state, reload } = useApi<Page<UserRow>>(`/admin/users?page=${page}&search=${encodeURIComponent(search)}&${filter}`)
  const saved = () => { setMessage('সংরক্ষণ হয়েছে।'); setIsAdding(false); reload() }
  return (
    <>
      <PageTitle title="সদস্য ও দাতা" text="নতুন নম্বর থেকে দান এলে দাতা নিজে থেকেই তৈরি হয়; মালিক পরে SMS কোড দিয়ে অ্যাকাউন্ট চালু করেন">
        <Button onClick={() => setIsAdding(!isAdding)}>+ নতুন ব্যবহারকারী</Button>
      </PageTitle>
      {message && <Success>{message}</Success>}
      {isAdding && (
        <Panel title="নতুন ব্যবহারকারী">
          <Form submitLabel="যোগ করুন" onCancel={() => setIsAdding(false)} onSubmit={async (values) => { await api.post('/admin/users', toQuery(values)); saved() }}>
            <Fields>
              <TextField label="নাম" name="full_name" maxLength={120} />
              <TextField label="মোবাইল নম্বর" name="mobile" inputMode="tel" />
              <RoleFields actor={actor} />
            </Fields>
            <p className="text-sm text-muted">পাসওয়ার্ড তিনি নিজে ঠিক করবেন: ওয়েবসাইটে মোবাইল নম্বর দিয়ে SMS কোড নিয়ে অ্যাকাউন্ট চালু করতে হবে।</p>
          </Form>
        </Panel>
      )}
      <Panel>
        <Form submitLabel="খুঁজুন" onSubmit={async (values) => { setSearch(String(values.get('search'))); setPage(1) }}>
          <div className="max-w-md"><TextField label="নাম বা মোবাইল নম্বর" name="search" required={false} /></div>
        </Form>
        <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1) }} />
        <Async state={state}>
          {({ data, meta }) => (
            <>
              <Table head={['নাম', 'মোবাইল', 'রোল', 'অ্যাকাউন্ট', 'মোট দান', 'সর্বশেষ', '']} empty={data.length === 0}>
                {data.map((user) => <UserLine key={user.id} user={user} actor={actor} onSaved={saved} />)}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
