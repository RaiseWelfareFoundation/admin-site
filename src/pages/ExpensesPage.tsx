import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { Stats } from '@components/Stats'
import { StatsSkeleton } from '@components/skeletons'
import { Async, Badge, Button, Fields, PageTitle, Pagination, Panel, SelectField, Table, Tabs, TextField, TextLink } from '@components/ui'
import { api } from '@libraries/api'
import { withoutEmptyFiles } from '@libraries/formData'
import { bn, date, EXPENSE_STATUS, money, today } from '@libraries/format'
import type { Data, Expense, ExpensePage, Options, Requisition, RequisitionPage } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const FILTERS = [
  { value: '', label: 'সব' }, { value: 'released', label: 'বিবরণ বাকি' }, { value: 'partial', label: 'আংশিক বিবরণ' }, { value: 'settled', label: 'সম্পন্ন' }, { value: 'voided', label: 'বাতিল' },
] as const

function ReleaseForm({ requisitions, options, chosen }: { requisitions: Requisition[]; options: Options; chosen: string | null }) {
  const navigate = useNavigate()
  const [id, setId] = useState(requisitions.some((row) => String(row.id) === chosen) ? (chosen ?? '') : '')
  const requisition = requisitions.find((row) => String(row.id) === id)

  async function release(values: FormData) {
    const { data } = await api.post<Data<Expense>>('/admin/expenses', withoutEmptyFiles(values))
    await navigate(`/expenses/${data.id}`)
    toast.success(`ভাউচার ${data.voucher_no}: টাকা রিলিজ হয়েছে।`)
  }

  if (requisitions.length === 0) return <p className="text-muted">টাকা ছাড়ার মতো কোনো অনুমোদিত রিকোজিশন নেই। নিজের করা রিকোজিশনে নিজে টাকা ছাড়া যায় না।</p>
  return (
    <Form submitLabel="রিলিজ করুন" onSubmit={release}>
      <Fields>
        <SelectField label="রিকোজিশন (শুধু অনুমোদিত)" name="requisition_id" required value={id} onChange={(event) => setId(event.target.value)}>
          <option value="" disabled>বেছে নিন</option>
          {requisitions.map((row) => <option key={row.id} value={row.id}>{row.req_no} · {row.title}</option>)}
        </SelectField>
        <SelectField label="কোন অ্যাকাউন্ট থেকে" name="account_id" required defaultValue="">
          <option value="" disabled>বেছে নিন</option>
          {options.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </SelectField>
        <TextField label="রিলিজের তারিখ" name="spent_on" type="date" max={today()} defaultValue={today()} />
        <TextField label={requisition ? `টাকার পরিমাণ (সর্বোচ্চ ${money(requisition.remaining)})` : 'টাকার পরিমাণ (৳)'} name="amount" inputMode="decimal" />
        <TextField label="কাকে দেওয়া হলো" name="released_to" maxLength={150} />
        <TextField label="চেক নম্বর বা TrxID (ব্যাংক মিলের জন্য)" name="reference_no" maxLength={60} required={false} />
        <TextField label="নোট" name="note" maxLength={300} required={false} />
        <TextField label="স্বাক্ষরিত ভাউচার (ঐচ্ছিক)" name="voucher" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={false} />
      </Fields>
      {requisition && <p className="rounded-xl bg-rose-soft px-4 py-3">প্রকল্প: {requisition.project.title} · অনুমোদিত {money(requisition.amount)} · এ পর্যন্ত রিলিজ {money(requisition.released)} · বাকি <strong>{money(requisition.remaining)}</strong></p>}
      <p className="text-sm text-muted">ভাউচার নম্বর নিজে বসে। সংরক্ষণের পর অঙ্ক বদলানো যায় না; খাতওয়ারি রসিদ পরে যোগ করতে হবে।</p>
    </Form>
  )
}

function NewRelease({ chosen }: { chosen: string | null }) {
  const { state: requisitions } = useApi<RequisitionPage>('/admin/requisitions?releasable=1')
  const { state: options } = useApi<Data<Options>>('/admin/options')
  return (
    <Async state={requisitions}>
      {({ data: rows }) => <Async state={options}>{({ data }) => <ReleaseForm requisitions={rows} options={data} chosen={chosen} />}</Async>}
    </Async>
  )
}

export function ExpensesPage({ mayRelease }: { mayRelease: boolean }) {
  const [params] = useSearchParams()
  const chosen = params.get('requisition')
  const [isAdding, setIsAdding] = useState(chosen !== null)
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('')
  const [page, setPage] = useState(1)
  const { state } = useApi<ExpensePage>(`/admin/expenses?page=${page}${filter && `&status=${filter}`}`)

  return (
    <>
      <PageTitle title="ব্যয়" text="প্রথমে ফান্ড রিলিজ, তারপর রসিদসহ বিবরণ; বিবরণ পূর্ণ হলে ব্যয় “সম্পন্ন” হয়">
        {mayRelease && <Button onClick={() => setIsAdding(!isAdding)}>{isAdding ? 'বন্ধ করুন' : '+ নতুন ফান্ড রিলিজ'}</Button>}
      </PageTitle>
      {mayRelease && isAdding && <Panel title="নতুন ফান্ড রিলিজ"><NewRelease chosen={chosen} /></Panel>}
      <Async state={state} skeleton={<StatsSkeleton />}>
        {({ data, meta, totals }) => (
          <>
            <Stats stats={[
              { label: 'বিবরণ বাকি', value: `${bn(totals.released.count)}টি`, note: `অব্যাখ্যাত ${money(totals.released.unexplained)}` },
              { label: 'আংশিক বিবরণ', value: `${bn(totals.partial.count)}টি`, note: `অব্যাখ্যাত ${money(totals.partial.unexplained)}` },
              { label: 'সম্পন্ন (রসিদসহ)', value: `${bn(totals.settled.count)}টি` },
            ]} />
            <Panel>
              <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1) }} />
              <Table head={['তারিখ', 'ভাউচার', 'রিকোজিশন', 'প্রকল্প', 'প্রাপক', 'রিলিজ', 'অব্যাখ্যাত', 'অবস্থা']} empty={data.length === 0}>
                {data.map((row) => (
                  <tr key={row.id}>
                    <td>{date(row.spent_on)}</td>
                    <td className="whitespace-nowrap"><TextLink to={`/expenses/${row.id}`}>{row.voucher_no}</TextLink></td>
                    <td><TextLink to={`/requisitions/${row.requisition.id}`}>{row.requisition.req_no}</TextLink></td>
                    <td>{row.project_title}</td>
                    <td>{row.released_to}</td>
                    <td className={`font-semibold ${row.voided_at ? 'line-through' : ''}`}>{money(row.amount)}</td>
                    <td>{row.voided_at ? '—' : money(row.unexplained)}</td>
                    <td>{row.voided_at ? <Badge tone="bad">বাতিল</Badge> : <Badge tone={EXPENSE_STATUS[row.status].tone}>{EXPENSE_STATUS[row.status].label}</Badge>}</td>
                  </tr>
                ))}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </Panel>
          </>
        )}
      </Async>
    </>
  )
}
