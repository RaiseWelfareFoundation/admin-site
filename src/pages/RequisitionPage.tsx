import { useState } from 'react'
import { useParams } from 'react-router'
import { toast } from 'react-toastify'
import { Form, ReasonForm } from '@components/Form'
import { RequisitionForm } from '@components/RequisitionForm'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, ErrorNotice, PageTitle, Panel, Table, TextField, TextLink } from '@components/ui'
import { api, asApiError, fileUrl } from '@libraries/api'
import { bn, date, day, EXPENSE_STATUS, money, REQUISITION_STATUS } from '@libraries/format'
import type { Data, ExpensePage, RequisitionDetails, SessionUser } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const DECISION = { pending: { label: 'অপেক্ষায়', tone: 'wait' }, approved: { label: 'অনুমোদন দিয়েছেন', tone: 'good' }, rejected: { label: 'প্রত্যাখ্যান করেছেন', tone: 'bad' } } as const

interface PartProps {
  requisition: RequisitionDetails
  onDone: (message: string) => void
}

function Vote({ requisition, onDone }: PartProps) {
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved')
  const isRejecting = decision === 'rejected'

  async function send(values: FormData) {
    await api.post(`/admin/requisitions/${requisition.id}/vote`, { decision, note: values.get('note') })
    onDone('আপনার ভোট নেওয়া হয়েছে।')
  }

  return (
    <Panel title="আপনার ভোট">
      <div className="grid grid-cols-2 gap-3">
        <Button variant={isRejecting ? 'chip' : 'primary'} aria-pressed={!isRejecting} onClick={() => setDecision('approved')}>অনুমোদন</Button>
        <Button variant={isRejecting ? 'primary' : 'chip'} aria-pressed={isRejecting} onClick={() => setDecision('rejected')}>প্রত্যাখ্যান</Button>
      </div>
      <Form submitLabel={isRejecting ? 'প্রত্যাখ্যান নিশ্চিত করুন' : 'অনুমোদন দিন'} onSubmit={send}>
        <TextField label={isRejecting ? 'কারণ (আবশ্যিক)' : 'মন্তব্য (ঐচ্ছিক)'} name="note" maxLength={300} required={isRejecting} />
      </Form>
      <p className="text-sm text-muted">ভোট দেওয়ার পর বদলানো যায় না। সবাই অনুমোদন দিলে তবেই টাকা ছাড়া যাবে।</p>
    </Panel>
  )
}

function Balance({ requisition: { project, status, available_after, available_at_submit } }: { requisition: RequisitionDetails }) {
  if (status !== 'draft' && status !== 'submitted' && status !== 'approved') return null
  const isShort = available_after.startsWith('-')
  return (
    <div className={`rounded-xl px-4 py-3 ${isShort ? 'border border-gold bg-gold-soft' : 'bg-rose-soft'}`}>
      <div>প্রকল্পে এখন ব্যয়যোগ্য {money(project.available)}। এই আবেদনের সব টাকা ছাড়ার পর থাকবে <strong>{money(available_after)}</strong>।</div>
      {isShort && <div className="font-semibold">{project.is_restricted ? 'এই তহবিলে ঘাটতি রাখা যায় না: যথেষ্ট টাকা না আসা পর্যন্ত সব টাকা ছাড়া যাবে না।' : 'এতে প্রকল্পে ঘাটতি হবে। ঘাটতি পরে প্রকল্পের আয় থেকে মেটাতে হবে।'}</div>}
      {available_at_submit !== null && <div className="text-sm text-muted">জমা দেওয়ার সময় ব্যয়যোগ্য ছিল {money(available_at_submit)}</div>}
    </div>
  )
}

function Papers({ requisition, isEditable, onDone }: PartProps & { isEditable: boolean }) {
  const [error, setError] = useState<string | null>(null)
  const remove = (id: number) => api.post(`/admin/requisitions/${requisition.id}/files/${id}/void`).then(
    () => onDone('ফাইলটি সরানো হয়েছে।'),
    (caught: unknown) => setError(asApiError(caught).message),
  )
  return (
    <Panel title="সংযুক্ত কাগজ">
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {requisition.files.length === 0 && <p className="text-muted">কোনো কাগজ যুক্ত করা হয়নি।</p>}
      <ul className="flex flex-col gap-2">
        {requisition.files.map(({ id }, index) => (
          <li key={id} className="flex items-center gap-4">
            <a href={fileUrl(id)} target="_blank" rel="noreferrer" className="text-brand underline">কাগজ {bn(index + 1)}</a>
            {isEditable && <Button size="small" variant="chip" onClick={() => void remove(id)}>সরান</Button>}
          </li>
        ))}
      </ul>
      {isEditable && (
        <Form resets submitLabel="কাগজ যোগ করুন" onSubmit={async (values) => { await api.post(`/admin/requisitions/${requisition.id}/files`, values); onDone('কাগজ যোগ হয়েছে।') }}>
          <TextField label="কোটেশন, চিঠি বা ছবি (JPG, PNG, WebP বা PDF, সর্বোচ্চ ৫ MB)" name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
        </Form>
      )}
    </Panel>
  )
}

function Releases({ requisition, mayRelease }: { requisition: RequisitionDetails; mayRelease: boolean }) {
  const { state } = useApi<ExpensePage>(`/admin/expenses?requisition_id=${requisition.id}`)
  return (
    <Panel title="ফান্ড রিলিজ">
      <p className="text-muted">অনুমোদিত {money(requisition.amount)} · রিলিজ {money(requisition.released)} · ফেরত {money(requisition.returned)} · আরও ছাড়া যাবে {money(requisition.remaining)}</p>
      <Async state={state}>
        {({ data }) => (
          <Table head={['ভাউচার', 'তারিখ', 'প্রাপক', 'পরিমাণ', 'অব্যাখ্যাত', 'অবস্থা']} empty={data.length === 0}>
            {data.map((expense) => (
              <tr key={expense.id}>
                <td><TextLink to={`/expenses/${expense.id}`}>{expense.voucher_no}</TextLink></td>
                <td>{date(expense.spent_on)}</td>
                <td>{expense.released_to}</td>
                <td className={expense.voided_at ? 'line-through' : ''}>{money(expense.amount)}</td>
                <td>{money(expense.unexplained)}</td>
                <td>{expense.voided_at ? <Badge tone="bad">বাতিল</Badge> : <Badge tone={EXPENSE_STATUS[expense.status].tone}>{EXPENSE_STATUS[expense.status].label}</Badge>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      {mayRelease && requisition.status === 'approved' && !requisition.is_mine && <TextLink to={`/expenses?requisition=${requisition.id}`}>এই রিকোজিশনে টাকা ছাড়ুন →</TextLink>}
    </Panel>
  )
}

function Details({ requisition, user, onDone }: PartProps & { user: SessionUser }) {
  const [open, setOpen] = useState<'edit' | 'cancel' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const may = (permission: string) => user.permissions.includes(permission)
  const path = `/admin/requisitions/${requisition.id}`
  const isOwnDraft = requisition.is_mine && requisition.status === 'draft' && may('requisition.create')
  const isRunning = requisition.status === 'draft' || requisition.status === 'submitted' || requisition.status === 'approved'

  function send(action: 'submit' | 'close', message: string) {
    setError(null)
    api.post(`${path}/${action}`).then(() => onDone(message), (caught: unknown) => setError(asApiError(caught).message))
  }

  return (
    <>
      <PageTitle title={requisition.title} text={`${requisition.req_no} · ${requisition.project.title}`}><TextLink to="/requisitions">← সব রিকোজিশন</TextLink></PageTitle>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-serif text-3xl font-bold text-brand">{money(requisition.amount)}</div>
              <Badge tone={REQUISITION_STATUS[requisition.status].tone}>{REQUISITION_STATUS[requisition.status].label}</Badge>
            </div>
            <p className="whitespace-pre-line">{requisition.purpose}</p>
            <p className="text-sm text-muted">
              আবেদনকারী: {requisition.requested_by}
              {requisition.submitted_at && ` · জমা ${day(requisition.submitted_at)}`}
              {requisition.needed_by && ` · দরকার ${date(requisition.needed_by)}`}
            </p>
            <Balance requisition={requisition} />
            {requisition.cancelled_at && <ErrorNotice>{day(requisition.cancelled_at)} তারিখে {requisition.cancelled_by} বাতিল করেছেন। কারণ: {requisition.cancel_reason}</ErrorNotice>}
            <div className="flex flex-wrap gap-3">
              {isOwnDraft && <Button onClick={() => send('submit', 'অনুমোদনের জন্য জমা হয়েছে।')}>অনুমোদনের জন্য জমা দিন</Button>}
              {isOwnDraft && <Button variant="chip" onClick={() => setOpen('edit')}>সম্পাদনা</Button>}
              {requisition.status === 'approved' && may('expense.itemize') && <Button variant="chip" onClick={() => send('close', 'রিকোজিশন বন্ধ হয়েছে।')}>হিসাব শেষ, বন্ধ করুন</Button>}
              {isRunning && (requisition.is_mine || may('approver.manage')) && <Button variant="chip" onClick={() => setOpen('cancel')}>রিকোজিশন বাতিল</Button>}
            </div>
            {isOwnDraft && <p className="text-sm text-muted">জমা দেওয়ার পর আর বদলানো যায় না। কারা অনুমোদন দেবেন তা তখনই নাম ধরে ঠিক হয়ে যায়।</p>}
          </Panel>
          {open === 'edit' && isOwnDraft && <Panel title="খসড়া সম্পাদনা"><RequisitionForm requisition={requisition} onCancel={() => setOpen(null)} onSave={async (values) => { await api.patch(path, values); setOpen(null); onDone('খসড়া সংরক্ষণ হয়েছে।') }} /></Panel>}
          {open === 'cancel' && isRunning && <Panel title="রিকোজিশন বাতিল"><ReasonForm label="বাতিল নিশ্চিত করুন" onCancel={() => setOpen(null)} onSubmit={async (reason) => { await api.post(`${path}/cancel`, { reason }); setOpen(null); onDone('রিকোজিশন বাতিল হয়েছে।') }} /></Panel>}
          <Papers requisition={requisition} isEditable={isOwnDraft} onDone={onDone} />
          {may('expense.view') && (requisition.status === 'approved' || requisition.status === 'closed') && <Releases key={requisition.released} requisition={requisition} mayRelease={may('expense.create')} />}
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {requisition.my_vote === 'pending' && requisition.status === 'submitted' && user.is_approver && <Vote requisition={requisition} onDone={onDone} />}
          {requisition.approvals.length > 0 && (
            <Panel title={`অনুমোদন (${bn(requisition.approvals_received)}/${bn(requisition.approvals_needed)})`}>
              <ul className="divide-y divide-line">
                {requisition.approvals.map((vote) => (
                  <li key={vote.approver_id} className="flex flex-col items-start gap-1 py-3">
                    <div className="font-semibold">{vote.full_name ?? '—'}{vote.approver_id === user.id && ' (আপনি)'}</div>
                    <Badge tone={DECISION[vote.decision].tone}>{DECISION[vote.decision].label}</Badge>
                    {(vote.note || vote.decided_at) && <div className="text-sm text-muted">{vote.decided_at && day(vote.decided_at)}{vote.note && ` · “${vote.note}”`}</div>}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  )
}

export function RequisitionPage({ user }: { user: SessionUser }) {
  const { id = '' } = useParams()
  const { state, reload } = useApi<Data<RequisitionDetails>>(`/admin/requisitions/${encodeURIComponent(id)}`)
  return (
    <>
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <Details requisition={data} user={user} onDone={(text) => { toast.success(text); reload() }} />}</Async>
    </>
  )
}
