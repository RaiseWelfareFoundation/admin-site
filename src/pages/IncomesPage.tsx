import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import { DonationSourceForm } from '@components/DonationSourceForm'
import { Form, ReasonForm } from '@components/Form'
import { Async, Badge, Button, Checkbox, Fields, PageTitle, Pagination, Panel, SelectField, Table, TextField, TextLink } from '@components/ui'
import { api, fileUrl } from '@libraries/api'
import { withoutEmptyFiles } from '@libraries/formData'
import { bn, date, donorKind, money, today } from '@libraries/format'
import type { Data, DonationSource, Income, IncomePage, Options, SourceChoice } from '@libraries/types'
import { useApi } from '@libraries/useApi'

interface EntryProps {
  options: Options
  onSaved: (income: Income) => void
  onSourceAdded: (source: SourceChoice) => void
}

function EntryForm({ options, onSaved, onSourceAdded }: EntryProps) {
  const [kindKey, setKindKey] = useState('person')
  const [sourceId, setSourceId] = useState('')
  const [isAddingSource, setIsAddingSource] = useState(false)
  const kind = options.donor_kinds.find(({ key }) => key === kindKey)
  const sources = options.donation_sources.filter(({ type }) => type === kindKey)

  async function save(values: FormData) {
    onSaved((await api.post<Data<Income>>('/admin/incomes', withoutEmptyFiles(values))).data)
  }

  function chooseKind(key: string) {
    setKindKey(key)
    setSourceId('')
    setIsAddingSource(false)
  }

  function sourceAdded(source: DonationSource) {
    onSourceAdded(source)
    // The kind may have been changed while this was being saved.
    setKindKey(source.type)
    setSourceId(String(source.id))
    setIsAddingSource(false)
    toast.success('উৎসটি যোগ হয়েছে ও বেছে নেওয়া হয়েছে।')
  }

  return (
    <>
      {/* Not inside the form below: what is already typed there stays. */}
      {isAddingSource && kind && (
        <div className="rounded-2xl border border-line p-5">
          <p className="mb-4 font-semibold">নতুন উৎস: {kind.label}</p>
          <DonationSourceForm kinds={options.donor_kinds} type={kind.key} onCancel={() => setIsAddingSource(false)} onSaved={sourceAdded} />
        </div>
      )}
      <Form submitLabel="সংরক্ষণ ও রসিদ তৈরি" onSubmit={save}>
        <Fields>
          <SelectField label="দাতার ধরন" name="donor_kind" value={kindKey} onChange={(event) => chooseKind(event.target.value)}>
            {options.donor_kinds.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
          </SelectField>
          {kindKey === 'person' && (
            <>
              <TextField label="দাতার মোবাইল নম্বর" name="donor_mobile" type="tel" placeholder="01XXXXXXXXX" />
              <TextField label="দাতার নাম (নতুন দাতা হলে)" name="donor_name" maxLength={120} required={false} />
            </>
          )}
          {kind?.needs_source && (
            <div className="flex flex-col items-start gap-2 *:first:w-full">
              <SelectField label={`কোন ${kind.label}`} name="source_id" required value={sourceId} onChange={(event) => setSourceId(event.target.value)}>
                <option value="" disabled>{sources.length === 0 ? 'এখনো কোনো উৎস নেই, আগে যোগ করুন' : 'বেছে নিন'}</option>
                {sources.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </SelectField>
              <Button size="small" variant="chip" onClick={() => setIsAddingSource(true)}>+ নতুন উৎস যোগ</Button>
            </div>
          )}
          <SelectField label="প্রকল্প বা তহবিল" name="project_id" required defaultValue="">
            <option value="" disabled>বেছে নিন</option>
            {options.projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </SelectField>
          <SelectField label="কোন অ্যাকাউন্টে এসেছে" name="account_id" required defaultValue="">
            <option value="" disabled>বেছে নিন</option>
            {options.accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </SelectField>
          <TextField label="টাকা পাওয়ার তারিখ" name="received_on" type="date" max={today()} defaultValue={today()} />
          <TextField label="টাকার পরিমাণ (৳)" name="amount" inputMode="decimal" placeholder="যেমন ৫০০০" />
          <TextField label="TrxID / রেফারেন্স" name="trx_id" required={false} maxLength={60} />
          <TextField label="নোট" name="note" hint="অন্য কেউ টাকা সংগ্রহ করলে তাঁর নাম লিখুন" required={false} maxLength={300} />
          <TextField
            label={kind?.proof_required ? 'প্রমাণের ফাইল: জমার স্লিপ বা গণনার কাগজ (আবশ্যিক)' : 'স্লিপের ছবি বা PDF (ঐচ্ছিক)'}
            name="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={kind?.proof_required ?? false}
          />
        </Fields>
        <Checkbox label="দাতার নাম প্রকাশ করা যাবে না" name="is_anonymous" />
        <p className="rounded-xl bg-rose-soft px-4 py-3 text-[15px]">যেসব প্রকল্পে প্রযোজ্য, সেখানে ১৫% নিজে থেকে পরিচালনা তহবিলে ধার্য হয়। রসিদ নম্বরও নিজে বসে। সংরক্ষণের পর আয় সম্পাদনা করা যায় না।</p>
      </Form>
    </>
  )
}

function NewIncome({ options, onSaved }: { options: Options; onSaved: (income: Income) => void }) {
  const [entry, setEntry] = useState(1)
  const [added, setAdded] = useState<SourceChoice[]>([])

  // A fresh form each time: a giver left from the last entry would be easy to miss.
  function saved(income: Income) {
    setEntry(entry + 1)
    onSaved(income)
  }

  return (
    <EntryForm
      key={entry}
      options={{ ...options, donation_sources: [...added, ...options.donation_sources] }}
      onSaved={saved}
      onSourceAdded={(source) => setAdded([source, ...added])}
    />
  )
}

function Row({ income, onVoid }: { income: Income; onVoid: (() => void) | null }) {
  const struck = income.voided_at ? 'line-through' : ''
  return (
    <tr>
      <td>{date(income.received_on)}</td>
      <td>{income.project.title}</td>
      <td>{income.donor.full_name ?? '—'}<div className="text-sm text-muted">{donorKind(income)}</div>{income.donor.mobile && <div className="text-sm text-muted">{income.donor.mobile}</div>}</td>
      <td>{income.account_name}<div className="text-sm text-muted">{income.trx_id}</div></td>
      <td>
        <TextLink to={`/incomes/${income.id}/receipt`} className={struck}>{income.receipt_no}</TextLink>
        {income.proof_ids.map((id) => <div key={id}><a href={fileUrl(id)} target="_blank" rel="noreferrer" className="text-sm text-brand underline">স্লিপ দেখুন</a></div>)}
      </td>
      <td className={`font-semibold ${struck}`}>{money(income.amount)}<div className="text-sm font-normal text-muted">১৫%: {money(income.overhead_amount)}</div></td>
      <td>
        {income.voided_at ? (
          <><Badge tone="bad">বাতিল</Badge><div className="text-sm text-muted">{income.void_reason} · {income.voided_by}</div></>
        ) : (
          <>
            <div className="text-sm text-muted">এন্ট্রি: {income.created_by}</div>
            {onVoid && (income.is_mine ? <span className="text-sm text-muted">নিজের এন্ট্রি অন্য কেউ বাতিল করবেন</span> : <Button size="small" variant="chip" onClick={onVoid}>বাতিল</Button>)}
          </>
        )}
      </td>
    </tr>
  )
}

export function IncomesPage({ mayEnter, mayVoid }: { mayEnter: boolean; mayVoid: boolean }) {
  const [params, setParams] = useSearchParams()
  const [voiding, setVoiding] = useState<Income | null>(null)
  const query = new URLSearchParams()
  for (const name of ['search', 'from', 'to', 'donor_kind', 'donor_id', 'source_id', 'page']) {
    const value = params.get(name)
    if (value) query.set(name, value)
  }
  const options = useApi<Data<Options>>('/admin/options').state
  const { state, reload } = useApi<IncomePage>(`/admin/incomes?${query}`)

  async function filter(values: FormData) {
    const next = new URLSearchParams()
    for (const [name, value] of values) if (typeof value === 'string' && value) next.set(name, value)
    setParams(next)
  }

  return (
    <>
      <PageTitle title="আয়" text="প্রতিটি টাকা প্রাপ্তির জন্য একটি এন্ট্রি ও একটি রসিদ" />
      {mayEnter && <Panel title="নতুন আয় এন্ট্রি"><Async state={options}>{({ data }) => <NewIncome options={data} onSaved={(income) => { toast.success(`রসিদ ${income.receipt_no} তৈরি হয়েছে।`); reload() }} />}</Async></Panel>}
      {voiding && (
        <Panel title={`আয় বাতিল: ${voiding.receipt_no} · ${money(voiding.amount)}`}>
          <p>বাতিল করলে আজকের তারিখে উল্টো এন্ট্রি বসে, আগের সারি কাটা দাগসহ থেকে যায় এবং রসিদ যাচাই করলে “বাতিল” দেখায়। বাতিল ফেরানো যায় না।</p>
          <ReasonForm
            key={voiding.id}
            label="বাতিল নিশ্চিত করুন"
            onCancel={() => setVoiding(null)}
            onSubmit={async (reason) => {
              await api.post(`/admin/incomes/${voiding.id}/void`, { reason })
              toast.success(`রসিদ ${voiding.receipt_no} বাতিল হয়েছে।`)
              setVoiding(null)
              reload()
            }}
          />
        </Panel>
      )}
      <Panel title="আয়ের তালিকা">
        <Form key={params.toString()} submitLabel="খুঁজুন" onSubmit={filter}>
          <Fields>
            <TextField label="দাতা, মোবাইল, রসিদ বা TrxID" name="search" required={false} defaultValue={params.get('search') ?? ''} />
            {/* Drawn again once the kinds are here, or the chosen one would be lost. */}
            <SelectField key={options.status} label="দাতার ধরন" name="donor_kind" defaultValue={params.get('donor_kind') ?? ''}>
              <option value="">সব</option>
              {options.status === 'ready' && options.data.data.donor_kinds.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
            </SelectField>
            <TextField label="তারিখ থেকে" name="from" type="date" required={false} defaultValue={params.get('from') ?? ''} />
            <TextField label="তারিখ পর্যন্ত" name="to" type="date" required={false} defaultValue={params.get('to') ?? ''} />
          </Fields>
        </Form>
        <Async state={state}>
          {({ data, meta, total_amount }) => (
            <>
              <p className="text-muted">{bn(meta.total)}টি এন্ট্রি, বাতিল বাদে মোট {money(total_amount)}</p>
              <Table head={['তারিখ', 'প্রকল্প', 'দাতা', 'অ্যাকাউন্ট', 'রসিদ', 'পরিমাণ', 'অবস্থা']} empty={data.length === 0}>
                {data.map((income) => <Row key={income.id} income={income} onVoid={mayVoid ? () => { setVoiding(income); window.scrollTo({ top: 0 }) } : null} />)}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={(page) => { const next = new URLSearchParams(params); next.set('page', String(page)); setParams(next) }} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
