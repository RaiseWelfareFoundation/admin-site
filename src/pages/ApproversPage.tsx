import { useState } from 'react'
import { Form } from '../components/Form'
import { Async, Badge, Button, ErrorNotice, PageTitle, Panel, Success, Table, TextField } from '../components/ui'
import { api, asApiError } from '../lib/api'
import { bn, day } from '../lib/format'
import type { Approver, Data, Page, UserRow } from '../lib/types'
import { useApi } from '../lib/useApi'

function AddApprover({ onAdded }: { onAdded: () => void }) {
  const [people, setPeople] = useState<UserRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function search(values: FormData) {
    setError(null)
    setPeople((await api.get<Page<UserRow>>(`/admin/users?search=${encodeURIComponent(String(values.get('search')))}`)).data)
  }
  const add = (id: number) => api.post('/admin/approvers', { user_id: id }).then(
    () => { setPeople(null); onAdded() },
    (caught: unknown) => { const failure = asApiError(caught); setError(Object.values(failure.fields).join(' ') || failure.message) },
  )

  return (
    <Panel title="অনুমোদনকারী যোগ করুন">
      <Form submitLabel="খুঁজুন" onSubmit={search}><div className="max-w-md"><TextField label="নাম বা মোবাইল নম্বর" name="search" /></div></Form>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {people && (
        <Table head={['নাম', 'মোবাইল', 'রোল', '']} empty={people.length === 0}>
          {people.map((person) => (
            <tr key={person.id}>
              <td>{person.full_name ?? '—'}</td>
              <td>{person.mobile}</td>
              <td>{person.role_name}</td>
              <td><Button size="small" onClick={() => void add(person.id)}>যোগ করুন</Button></td>
            </tr>
          ))}
        </Table>
      )}
    </Panel>
  )
}

export function ApproversPage() {
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [warned, setWarned] = useState<Approver | null>(null)
  const { state, reload } = useApi<Data<Approver[]>>('/admin/approvers')
  const done = (text: string) => { setMessage(text); setError(null); setWarned(null); reload() }
  const change = (approver: Approver) => api.patch(`/admin/approvers/${approver.user_id}`, { is_active: !approver.is_active }).then(
    () => done(approver.is_active ? 'নিষ্ক্রিয় করা হয়েছে।' : 'সক্রিয় করা হয়েছে।'),
    (caught: unknown) => setError(asApiError(caught).message),
  )

  return (
    <>
      <PageTitle title="অনুমোদনকারী" text="কারা ব্যয়ের অনুমোদন দেবেন" />
      {message && <Success>{message}</Success>}
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {warned && (
        <Panel title={`${warned.full_name} এখনো ${bn(warned.waiting ?? 0)}টি রিকোজিশনে ভোট দেননি`}>
          <p>নিষ্ক্রিয় করলে ওই রিকোজিশনগুলো আটকে যাবে। তখন সেগুলো বাতিল করে নতুন করে তুলতে হবে।</p>
          <div className="flex flex-wrap gap-3"><Button onClick={() => void change(warned)}>তবু নিষ্ক্রিয় করুন</Button><Button variant="chip" onClick={() => setWarned(null)}>ফিরে যান</Button></div>
        </Panel>
      )}
      <Panel title="নির্ধারিত অনুমোদনকারী">
        <Async state={state}>
          {({ data }) => (
            <Table head={['নাম', 'রোল', 'অবস্থা', 'ভোট বাকি', 'যোগ হয়েছে', '']} empty={data.length === 0}>
              {data.map((approver) => (
                <tr key={approver.user_id}>
                  <td>{approver.full_name ?? '—'}</td>
                  <td>{approver.role_name}</td>
                  <td><Badge tone={approver.is_active ? 'good' : 'plain'}>{approver.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</Badge></td>
                  <td>{bn(approver.waiting ?? 0)}</td>
                  <td>{day(approver.added_at)}</td>
                  <td><Button size="small" variant="chip" onClick={() => { if (approver.is_active && approver.waiting) setWarned(approver); else void change(approver) }}>{approver.is_active ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}</Button></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Panel>
      <AddApprover onAdded={() => done('অনুমোদনকারী যোগ হয়েছে।')} />
      <Panel title="নিয়ম">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>যেকোনো অঙ্কের রিকোজিশনে সব সক্রিয় অনুমোদনকারীর অনুমোদন লাগে।</li>
          <li>আবেদনকারী নিজে ভোট দেন না। কে কে ভোট দেবেন তা জমা দেওয়ার মুহূর্তে নাম ধরে ঠিক হয়ে যায়।</li>
          <li>ভোট চূড়ান্ত। কাউকে সরাতে নিষ্ক্রিয় করুন, আগের ভোট বৈধ থাকবে।</li>
          <li>নতুন অনুমোদনকারী শুধু এরপরের আবেদনে ভোট দেবেন।</li>
        </ul>
      </Panel>
    </>
  )
}
