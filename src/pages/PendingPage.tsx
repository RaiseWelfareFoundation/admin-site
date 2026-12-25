import { useState } from 'react'
import { Form, ReasonForm } from '../components/Form'
import { Async, Badge, Button, Fields, PageTitle, Pagination, Panel, SelectField, Success, Table, Tabs, TextField, TextLink } from '../components/ui'
import { api } from '../lib/api'
import { date, money, SOURCE_LABEL, today } from '../lib/format'
import type { Data, Options, Page, PendingCollection, SourceType } from '../lib/types'
import { useApi } from '../lib/useApi'

const STATUS = {
  open: { label: 'বাকি', tone: 'bad' }, partial: { label: 'আংশিক', tone: 'wait' }, settled: { label: 'জমা সম্পন্ন', tone: 'good' }, voided: { label: 'বাতিল', tone: 'plain' },
} as const
const FILTERS = [{ value: '', label: 'সব' }, { value: 'open', label: 'বাকি' }, { value: 'partial', label: 'আংশিক' }, { value: 'settled', label: 'জমা সম্পন্ন' }] as const
const SOURCES: SourceType[] = ['individual', 'mosque', 'event', 'other']

function NewLog({ onSaved }: { onSaved: (log: PendingCollection) => void }) {
  const { state } = useApi<Data<Options>>('/admin/options')
  return (
    <Form resets submitLabel="লগ করুন" onSubmit={async (values) => onSaved((await api.post<Data<PendingCollection>>('/admin/pending-collections', Object.fromEntries(values))).data)}>
      <Fields>
        <TextField label="কার কাছে টাকা আছে (মোবাইল নম্বর)" name="held_by_mobile" type="tel" placeholder="01XXXXXXXXX" />
        <TextField label="টাকার পরিমাণ (৳)" name="amount" inputMode="decimal" />
        <TextField label="সংগ্রহের তারিখ" name="collected_on" type="date" max={today()} defaultValue={today()} />
        <SelectField label="প্রকল্প (জানা থাকলে)" name="project_id" defaultValue="">
          <option value="">এখনো জানা নেই</option>
          {state.status === 'ready' && state.data.data.projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </SelectField>
        <SelectField label="উৎস" name="source_type" defaultValue="mosque">{SOURCES.map((value) => <option key={value} value={value}>{SOURCE_LABEL[value]}</option>)}</SelectField>
        <TextField label="দাতার মোবাইল (জানা থাকলে)" name="donor_mobile" type="tel" required={false} />
        <TextField label="দাতার নাম (নতুন দাতা হলে)" name="donor_name" maxLength={120} required={false} />
        <TextField label="নোট" name="note" maxLength={300} required={false} />
      </Fields>
    </Form>
  )
}

export function PendingPage({ mayDeposit }: { mayDeposit: boolean }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('')
  const [page, setPage] = useState(1)
  const [voiding, setVoiding] = useState<PendingCollection | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const { state, reload } = useApi<Page<PendingCollection>>(`/admin/pending-collections?page=${page}${filter && `&status=${filter}`}`)
  const done = (text: string) => { setMessage(text); setVoiding(null); reload() }

  return (
    <>
      <PageTitle title="অমীমাংসিত কালেকশন" text="যাঁদের কাছে টাকা আছে কিন্তু এখনো অ্যাকাউন্টে জমা হয়নি" />
      {message && <Success>{message}</Success>}
      <Panel title="নতুন লগ"><NewLog onSaved={(log) => done(`${log.log_no} লেখা হয়েছে।`)} /></Panel>
      {voiding && (
        <Panel title={`লগ বাতিল: ${voiding.log_no} · ${money(voiding.amount)}`}>
          <ReasonForm key={voiding.id} label="বাতিল নিশ্চিত করুন" onCancel={() => setVoiding(null)} onSubmit={async (reason) => { await api.post(`/admin/pending-collections/${voiding.id}/void`, { reason }); done(`${voiding.log_no} বাতিল হয়েছে।`) }} />
        </Panel>
      )}
      <Panel>
        <Tabs options={[...FILTERS]} value={filter} onChange={(next) => { setFilter(next); setPage(1) }} />
        <Async state={state}>
          {({ data, meta }) => (
            <>
              <Table head={['লগ', 'কার কাছে', 'প্রকল্প', 'তারিখ', 'পরিমাণ', 'জমা হয়েছে', 'বাকি', 'অবস্থা', 'কাজ']} empty={data.length === 0}>
                {data.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap">{log.log_no}</td>
                    <td>{log.held_by.full_name ?? '—'}<div className="text-sm text-muted">{log.held_by.mobile}</div></td>
                    <td>{log.project_title ?? 'অজানা'}<div className="text-sm text-muted">{SOURCE_LABEL[log.source_type]}</div></td>
                    <td>{date(log.collected_on)}</td>
                    <td>{money(log.amount)}</td>
                    <td>{log.deposited ? money(log.deposited) : '—'}</td>
                    <td className="font-semibold">{log.remaining ? money(log.remaining) : '—'}</td>
                    <td><Badge tone={STATUS[log.status].tone}>{STATUS[log.status].label}</Badge>{log.void_reason && <div className="text-sm text-muted">{log.void_reason}</div>}</td>
                    <td><div className="flex flex-wrap gap-2">
                      {mayDeposit && (log.status === 'open' || log.status === 'partial') && <TextLink to={`/incomes?log=${log.id}`}>জমা নিন →</TextLink>}
                      {log.status === 'open' && <Button size="small" variant="chip" onClick={() => { setMessage(null); setVoiding(log) }}>বাতিল</Button>}
                    </div></td>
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
