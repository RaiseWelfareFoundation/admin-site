import { useState } from 'react'
import { Form } from '../components/Form'
import { Async, Badge, Button, ErrorNotice, PageTitle, Pagination, Panel, Success, Table, Tabs, TextField, TextLink } from '../components/ui'
import { api, asApiError } from '../lib/api'
import { bn, moment, money } from '../lib/format'
import type { Data, OnlinePayment, OnlinePaymentPage } from '../lib/types'
import { useApi } from '../lib/useApi'

const FILTERS = [
  { value: '', label: 'সব' },
  { value: 'pending', label: 'অসম্পূর্ণ' },
  { value: 'success', label: 'সফল' },
  { value: 'failed', label: 'টাকা আসেনি' },
] as const
type Filter = (typeof FILTERS)[number]['value']

const STATUS = {
  pending: { tone: 'wait', label: 'অসম্পূর্ণ' },
  success: { tone: 'good', label: 'সফল' },
  failed: { tone: 'plain', label: 'টাকা আসেনি' },
} as const

const PROBLEM = {
  unclear: 'বিকাশ পরিষ্কার উত্তর দেয়নি',
  mismatch: 'বিকাশের পরিমাণ বা নম্বর আমাদের সঙ্গে মেলে না',
}

const ANSWER = {
  paid: 'টাকা এসেছে, আয় ও রসিদ তৈরি হয়েছে।',
  not_paid: 'বিকাশ জানিয়েছে, টাকা এখনো আসেনি।',
  unknown: 'বিকাশের কাছ থেকে পরিষ্কার উত্তর পাওয়া যায়নি। পরে আবার দেখুন, অথবা বিকাশের মার্চেন্ট পোর্টালে মিলিয়ে নিন।',
}

function Line({ payment, isBusy, onCheck }: { payment: OnlinePayment; isBusy: boolean; onCheck: () => void }) {
  return (
    <tr>
      <td>{payment.payment_no}<div className="text-sm text-muted">{moment(payment.created_at)}</div></td>
      <td>{payment.donor.full_name ?? '—'}<div className="text-sm text-muted">{payment.donor.mobile}{payment.is_anonymous && ' · নাম প্রকাশ নয়'}</div></td>
      <td>{payment.project_title}</td>
      <td className="font-semibold">{money(payment.amount)}</td>
      <td>{payment.trx_id ?? '—'}<div className="text-sm break-all text-muted">{payment.gateway_ref}</div></td>
      <td>
        <Badge tone={STATUS[payment.status].tone}>{STATUS[payment.status].label}</Badge>
        {payment.problem && <div className="mt-1 text-sm text-brand">{PROBLEM[payment.problem]}</div>}
      </td>
      <td>
        {payment.status === 'pending' && <Button size="small" disabled={isBusy} onClick={onCheck}>আবার দেখুন</Button>}
        {payment.receipt_no && payment.income_id !== null && <TextLink to={`/incomes/${payment.income_id}/receipt`}>রসিদ {payment.receipt_no}</TextLink>}
      </td>
    </tr>
  )
}

export function OnlinePaymentsPage() {
  const [filter, setFilter] = useState<Filter>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState<number | null>(null)
  const [message, setMessage] = useState<{ isError: boolean; text: string } | null>(null)
  const query = new URLSearchParams({ status: filter, search, page: String(page) })
  const { state, reload } = useApi<OnlinePaymentPage>(`/admin/online-payments?${query}`)

  async function check(payment: OnlinePayment) {
    setBusy(payment.id)
    setMessage(null)
    try {
      const { answer } = await api.post<Data<OnlinePayment> & { answer: keyof typeof ANSWER | null }>(`/admin/online-payments/${payment.id}/check`)
      setMessage({ isError: false, text: `${payment.payment_no}: ${ANSWER[answer ?? 'paid']}` })
      reload()
    } catch (error) {
      setMessage({ isError: true, text: asApiError(error).message })
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageTitle title="অনলাইন পেমেন্ট" text="বিকাশ টাকা নিশ্চিত করলে আয় ও রসিদ নিজে থেকেই তৈরি হয়। হাতে করে কোনো পেমেন্ট সফল দেখানো যায় না।" />
      {message && (message.isError ? <ErrorNotice>{message.text}</ErrorNotice> : <Success>{message.text}</Success>)}
      <Panel>
        <Form submitLabel="খুঁজুন" onSubmit={async (values) => { setSearch(String(values.get('search') ?? '')); setPage(1) }}>
          <div className="max-w-md"><TextField label="পেমেন্ট নম্বর, TrxID বা মোবাইল" name="search" required={false} /></div>
        </Form>
        <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1) }} />
        <Async state={state}>
          {({ data, meta, unclear }) => (
            <>
              {unclear > 0 && <ErrorNotice>{bn(unclear)}টি পেমেন্টের পরিষ্কার উত্তর এক দিনেও পাওয়া যায়নি। বিকাশের মার্চেন্ট পোর্টালে মিলিয়ে দেখুন।</ErrorNotice>}
              <Table head={['পেমেন্ট', 'দাতা', 'প্রকল্প', 'পরিমাণ', 'TrxID', 'অবস্থা', '']} empty={data.length === 0}>
                {data.map((payment) => <Line key={payment.id} payment={payment} isBusy={busy !== null} onCheck={() => void check(payment)} />)}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
