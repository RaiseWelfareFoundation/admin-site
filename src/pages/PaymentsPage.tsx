import { useState } from 'react'
import { Form, ReasonForm } from '../components/Form'
import { Async, Badge, Button, PageTitle, Pagination, Panel, Success, Table, Tabs, TextField, TextLink } from '../components/ui'
import { api } from '../lib/api'
import { bn, date, money, today } from '../lib/format'
import type { Data, Payment, PaymentPage } from '../lib/types'
import { useApi } from '../lib/useApi'

const FILTERS = [
  { value: 'pending', label: 'অপেক্ষমাণ' },
  { value: 'success', label: 'যাচাইকৃত' },
  { value: 'rejected', label: 'বাতিল' },
] as const
type Filter = (typeof FILTERS)[number]['value']

function Decision({ payment, action, onDone, onCancel }: { payment: Payment; action: 'approve' | 'reject'; onDone: (message: string) => void; onCancel: () => void }) {
  async function approve(values: FormData) {
    const { data } = await api.post<Data<Payment>>(`/admin/payments/${payment.id}/approve`, Object.fromEntries(values))
    onDone(`রসিদ ${data.receipt_no} তৈরি হয়েছে।`)
  }
  async function reject(reason: string) {
    await api.post(`/admin/payments/${payment.id}/reject`, { reason })
    onDone('দানটি বাতিল করা হয়েছে।')
  }
  return (
    <Panel title={`${action === 'approve' ? 'যাচাই ও অনুমোদন' : 'বাতিল'}: ${payment.donor.full_name ?? payment.donor.mobile} · ${money(payment.amount)} · ${payment.trx_id}`}>
      {action === 'approve' ? (
        <Form submitLabel="অনুমোদন করুন ও রসিদ তৈরি করুন" onSubmit={approve} onCancel={onCancel}>
          <p>{payment.account_name}-এর স্টেটমেন্টে এই TrxID ও ঠিক এই পরিমাণ টাকা মিলিয়ে দেখেছেন তো? অনুমোদনের পর আয় আর সম্পাদনা করা যায় না।</p>
          <div className="max-w-xs"><TextField label="স্টেটমেন্টে টাকা আসার তারিখ" name="received_on" type="date" max={today()} defaultValue={today()} /></div>
        </Form>
      ) : (
        <ReasonForm label="বাতিল নিশ্চিত করুন" onSubmit={reject} onCancel={onCancel} />
      )}
    </Panel>
  )
}

export function PaymentsPage() {
  const [filter, setFilter] = useState<Filter>('pending')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<{ payment: Payment; action: 'approve' | 'reject' } | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const { state, reload } = useApi<PaymentPage>(`/admin/payments?status=${filter}&page=${page}`)

  function choose(payment: Payment, action: 'approve' | 'reject') {
    setMessage(null)
    setOpen({ payment, action })
  }

  return (
    <>
      <PageTitle title="দান যাচাই" text="ওয়েবসাইটের ফর্ম থেকে আসা দান ব্যাংক বা বিকাশ স্টেটমেন্টের সঙ্গে মিলিয়ে অনুমোদন করুন" />
      {message && <Success>{message}</Success>}
      {open && (
        <Decision
          key={`${open.payment.id}-${open.action}`}
          {...open}
          onCancel={() => setOpen(null)}
          onDone={(text) => {
            setOpen(null)
            setMessage(text)
            reload()
          }}
        />
      )}
      <Panel>
        <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1); setOpen(null) }} />
        <Async state={state}>
          {({ data, meta, waiting }) => (
            <>
              <p className="text-muted">যাচাইয়ের অপেক্ষায় {bn(waiting.pending)}টি, মোট {money(waiting.pending_amount)}</p>
              <Table head={['তারিখ', 'দাতা', 'প্রকল্প', 'অ্যাকাউন্ট', 'TrxID', 'পরিমাণ', filter === 'pending' ? 'কাজ' : 'ফলাফল']} empty={data.length === 0}>
                {data.map((payment) => (
                  <tr key={payment.id}>
                    <td>{date(payment.created_at.slice(0, 10))}</td>
                    <td>{payment.donor.full_name ?? '—'}<div className="text-sm text-muted">{payment.donor.mobile}{payment.is_anonymous && ' · নাম প্রকাশ নয়'}</div></td>
                    <td>{payment.project_title}</td>
                    <td>{payment.account_name}</td>
                    <td>{payment.trx_id}{payment.is_trx_repeated && <div><Badge tone="bad">একই TrxID আরও আছে</Badge></div>}</td>
                    <td className="font-semibold">{money(payment.amount)}</td>
                    <td>
                      {payment.status === 'pending' ? (
                        <div className="flex flex-wrap gap-2">
                          <Button size="small" onClick={() => choose(payment, 'approve')}>যাচাই ও অনুমোদন</Button>
                          <Button size="small" variant="chip" onClick={() => choose(payment, 'reject')}>বাতিল</Button>
                        </div>
                      ) : (
                        <>
                          {payment.receipt_no && payment.income_id !== null && <TextLink to={`/incomes/${payment.income_id}/receipt`}>রসিদ {payment.receipt_no}</TextLink>}
                          {payment.reject_reason}
                          <div className="text-sm text-muted">{payment.verified_by}</div>
                        </>
                      )}
                    </td>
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
