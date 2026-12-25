import { useState } from 'react'
import { FileLinks } from '../components/FileLinks'
import { Form, ReasonForm } from '../components/Form'
import { Async, Badge, Button, Fields, PageTitle, Pagination, Panel, SelectField, Success, Table, TextField, TextLink } from '../components/ui'
import { api } from '../lib/api'
import { withoutEmptyFiles } from '../lib/formData'
import { bn, date, day, money, today } from '../lib/format'
import type { Data, Options, Page, Transfer } from '../lib/types'
import { useApi } from '../lib/useApi'

function TransferForm({ onSaved }: { onSaved: () => void }) {
  const { state } = useApi<Data<Options>>('/admin/options')
  return (
    <Panel title="নতুন ট্রান্সফার">
      <Async state={state}>
        {({ data }) => {
          const choices = data.accounts.map((account) => <option key={account.id} value={account.id}>{account.name} ({account.code})</option>)
          return (
            <Form submitLabel="ট্রান্সফার লিখুন" resets onSubmit={async (values) => { await api.post('/admin/transfers', withoutEmptyFiles(values)); onSaved() }}>
              <Fields>
                <SelectField label="যে অ্যাকাউন্ট থেকে" name="from_account_id" required defaultValue=""><option value="" disabled>বেছে নিন</option>{choices}</SelectField>
                <SelectField label="যে অ্যাকাউন্টে" name="to_account_id" required defaultValue=""><option value="" disabled>বেছে নিন</option>{choices}</SelectField>
                <TextField label="টাকার পরিমাণ" name="amount" inputMode="decimal" />
                <TextField label="তারিখ" name="transferred_on" type="date" defaultValue={today()} max={today()} />
                <TextField label="চেক নম্বর বা TrxID" name="reference_no" maxLength={60} required={false} />
                <TextField label="কারণ" name="note" maxLength={300} />
                <TextField label="ব্যাংক স্লিপ (ঐচ্ছিক)" name="slip" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={false} />
              </Fields>
            </Form>
          )
        }}
      </Async>
    </Panel>
  )
}

function Row({ transfer, maySeeTrail, onVoided }: { transfer: Transfer; maySeeTrail: boolean; onVoided: () => void }) {
  const [isVoiding, setIsVoiding] = useState(false)
  return (
    <>
      <tr>
        <td>{maySeeTrail ? <TextLink to={`/trail/${transfer.transfer_no}`}>{bn(transfer.transfer_no)}</TextLink> : bn(transfer.transfer_no)}</td>
        <td className="whitespace-nowrap">{date(transfer.transferred_on)}</td>
        <td>{transfer.from} → {transfer.to}</td>
        <td className={transfer.voided_at ? 'line-through' : 'font-semibold'}>{money(transfer.amount)}</td>
        <td>{transfer.note}{transfer.reference_no && <div className="text-sm text-muted">{transfer.reference_no}</div>}<FileLinks ids={transfer.file_ids} label="স্লিপ" /></td>
        <td>{transfer.created_by ?? '—'}</td>
        <td>
          {transfer.voided_at
            ? <><Badge tone="bad">বাতিল</Badge><div className="text-sm text-muted">{transfer.void_reason} · {transfer.voided_by}, {day(transfer.voided_at)}</div></>
            : transfer.is_mine
              ? <span className="text-sm text-muted">নিজের লেখা, বাতিল করবেন অন্য কেউ</span>
              : <Button size="small" variant="chip" onClick={() => setIsVoiding(!isVoiding)}>বাতিল</Button>}
        </td>
      </tr>
      {isVoiding && (
        <tr><td colSpan={7}><ReasonForm label="ট্রান্সফার বাতিল করুন" onCancel={() => setIsVoiding(false)} onSubmit={async (reason) => { await api.post(`/admin/transfers/${transfer.id}/void`, { reason }); setIsVoiding(false); onVoided() }} /></td></tr>
      )}
    </>
  )
}

export function TransfersPage({ maySeeTrail }: { maySeeTrail: boolean }) {
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState<string | null>(null)
  const { state, reload } = useApi<Page<Transfer>>(`/admin/transfers?page=${page}`)
  const saved = (text: string) => { setMessage(text); reload() }
  return (
    <>
      <PageTitle title="ট্রান্সফার" text="নিজেদের এক অ্যাকাউন্ট থেকে অন্য অ্যাকাউন্টে টাকা নেওয়া। এটি আয়ও নয়, ব্যয়ও নয়" />
      {message && <Success>{message}</Success>}
      <TransferForm onSaved={() => saved('ট্রান্সফার লেখা হয়েছে।')} />
      <Panel title="সব ট্রান্সফার">
        <Async state={state}>
          {({ data, meta }) => (
            <>
              <Table head={['নম্বর', 'তারিখ', 'কোথা থেকে কোথায়', 'টাকা', 'কারণ', 'কে লিখেছেন', '']} empty={data.length === 0}>
                {data.map((transfer) => <Row key={transfer.id} transfer={transfer} maySeeTrail={maySeeTrail} onVoided={() => saved('ট্রান্সফার বাতিল হয়েছে।')} />)}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
