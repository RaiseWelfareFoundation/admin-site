import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { toast } from 'react-toastify'
import { FileLinks } from '@components/FileLinks'
import { Form, ReasonForm } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, ErrorNotice, Fields, PageTitle, Panel, SelectField, SkeletonRows, Table, TextField, TextLink } from '@components/ui'
import { api, asApiError } from '@libraries/api'
import { withoutEmptyFiles } from '@libraries/formData'
import { date, EXPENSE_STATUS, isZero, money, today } from '@libraries/format'
import type { Data, ExpenseDetails, ExpenseItem, FundReturn, Options } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const FILES = 'image/jpeg,image/png,image/webp,application/pdf'

interface FormsProps {
  expense: ExpenseDetails
  options: Options
  onSaved: (message: string) => void
}

function ItemForm({ expense, options, onSaved }: FormsProps) {
  return (
    <Form resets submitLabel="রসিদ যোগ করুন" onSubmit={async (values) => { await api.post(`/admin/expenses/${expense.id}/items`, withoutEmptyFiles(values)); onSaved('রসিদ যোগ হয়েছে।') }}>
      <Fields>
        <SelectField label="খাত" name="category_id" required defaultValue="">
          <option value="" disabled>বেছে নিন</option>
          {options.expense_categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </SelectField>
        <TextField label="বিবরণ" name="description" maxLength={300} placeholder="যেমন সিমেন্ট ৫০ বস্তা" />
        <TextField label={`অঙ্ক (সর্বোচ্চ ${money(expense.unexplained)})`} name="amount" inputMode="decimal" />
        <TextField label="দোকান বা প্রাপক" name="vendor" maxLength={150} required={false} />
        <TextField label="তারিখ" name="item_date" type="date" max={today()} defaultValue={today()} />
        <TextField label="দোকানের রসিদ নম্বর" name="receipt_no" maxLength={40} required={false} />
        <TextField label="রসিদের ছবি বা PDF (সর্বোচ্চ ৫টি)" name="files[]" type="file" accept={FILES} multiple />
      </Fields>
    </Form>
  )
}

function ReturnForm({ expense, options, onSaved }: FormsProps) {
  return (
    <Form resets submitLabel="ফেরত জমা দিন" onSubmit={async (values) => { await api.post(`/admin/expenses/${expense.id}/returns`, values); onSaved('ফেরত লেখা হয়েছে।') }}>
      <Fields>
        <TextField label={`ফেরতের অঙ্ক (সর্বোচ্চ ${money(expense.unexplained)})`} name="amount" inputMode="decimal" />
        <SelectField label="কোন অ্যাকাউন্টে জমা হলো" name="account_id" required defaultValue="">
          <option value="" disabled>বেছে নিন</option>
          {options.accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </SelectField>
        <TextField label="জমার তারিখ" name="returned_on" type="date" max={today()} defaultValue={today()} />
        <TextField label="নোট" name="note" maxLength={300} required={false} />
        <TextField label="ব্যাংক স্লিপ" name="slip" type="file" accept={FILES} />
      </Fields>
    </Form>
  )
}

function Explain({ expense, mayAddCategory, onSaved }: { expense: ExpenseDetails; mayAddCategory: boolean; onSaved: (message: string) => void }) {
  const [open, setOpen] = useState<'item' | 'return' | 'category' | null>(null)
  const { state, reload } = useApi<Data<Options>>('/admin/options')
  return (
    <Panel>
      <div className="flex flex-wrap gap-3">
        <Button size="small" variant={open === 'item' ? 'primary' : 'chip'} onClick={() => setOpen('item')}>+ রসিদ যোগ করুন</Button>
        <Button size="small" variant={open === 'return' ? 'primary' : 'chip'} onClick={() => setOpen('return')}>ফেরত জমা দিন</Button>
        {mayAddCategory && <Button size="small" variant={open === 'category' ? 'primary' : 'chip'} onClick={() => setOpen('category')}>+ নতুন খাত</Button>}
      </div>
      <Async state={state} skeleton={open && <SkeletonRows />}>
        {({ data }) => (
          <>
            {open === 'item' && <ItemForm expense={expense} options={data} onSaved={onSaved} />}
            {open === 'return' && <ReturnForm expense={expense} options={data} onSaved={onSaved} />}
            {open === 'category' && (
              <Form resets submitLabel="খাত যোগ করুন" onSubmit={async (values) => { await api.post('/admin/expense-categories', Object.fromEntries(values)); reload(); onSaved('খাত যোগ হয়েছে।') }}>
                <TextField label="খাতের নাম (পরে বদলানো যায় না)" name="name" maxLength={100} />
              </Form>
            )}
          </>
        )}
      </Async>
      <p className="text-sm text-muted">ফাইল ছাড়া কোনো বিবরণ বা ফেরত ধরা হয় না। ভুল হলে মোছা যায় না: অন্য একজন কারণসহ বাতিল করবেন, তারপর নতুন এন্ট্রি দিতে হবে।</p>
    </Panel>
  )
}

/** Who entered it, and either why it was voided or the button to void it. */
function EntryState({ entry, onVoid }: { entry: ExpenseItem | FundReturn; onVoid: (() => void) | null }) {
  if (entry.voided_at) return <><Badge tone="bad">বাতিল</Badge><div className="text-sm text-muted">{entry.void_reason} · {entry.voided_by}</div></>
  return (
    <>
      <div className="text-sm text-muted">এন্ট্রি: {entry.created_by}</div>
      {onVoid && (entry.is_mine ? <div className="text-sm text-muted">নিজের এন্ট্রি অন্য কেউ বাতিল করবেন</div> : <Button size="small" variant="chip" onClick={onVoid}>বাতিল</Button>)}
    </>
  )
}

interface Target {
  path: string
  title: string
}

function Details({ expense, mayExplain, mayVoid, mayAddCategory, onDone }: { expense: ExpenseDetails; mayExplain: boolean; mayVoid: boolean; mayAddCategory: boolean; onDone: (message: string) => void }) {
  const [target, setTarget] = useState<Target | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isOpen = !expense.voided_at && expense.status !== 'settled'
  // Once the requisition is closed its receipts are final.
  const voidButton = (path: string, title: string) => (mayVoid && expense.requisition.status !== 'closed' ? () => { setTarget({ path, title }); window.scrollTo({ top: 0 }) } : null)
  const hasEntries = !isZero(expense.itemized) || !isZero(expense.returned)
  const voidRelease = hasEntries ? null : voidButton(`expenses/${expense.id}`, `রিলিজ ${expense.voucher_no}`)
  const struck = (entry: ExpenseItem | FundReturn) => (entry.voided_at ? 'line-through' : '')
  const facts: [string, ReactNode][] = [
    ['রিকোজিশন', <TextLink key="r" to={`/requisitions/${expense.requisition.id}`}>{expense.requisition.req_no} · {expense.requisition.title}</TextLink>],
    ['প্রকল্প', expense.project_title], ['অ্যাকাউন্ট', expense.account_name], ['তারিখ', date(expense.spent_on)], ['প্রাপক', expense.released_to ?? '—'],
    ['চেক / TrxID', expense.reference_no ?? '—'], ['নোট', expense.note ?? '—'], ['রিলিজ করেছেন', expense.created_by ?? '—'],
  ]

  return (
    <>
      <PageTitle title={`রিলিজ ${expense.voucher_no}`} text={expense.requisition.title}><TextLink to="/expenses">← সব ব্যয়</TextLink></PageTitle>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {target && (
        <Panel title={`বাতিল: ${target.title}`}>
          <ReasonForm key={target.path} label="বাতিল নিশ্চিত করুন" onCancel={() => setTarget(null)} onSubmit={async (reason) => { await api.post(`/admin/${target.path}/void`, { reason }); setTarget(null); onDone(`${target.title} বাতিল হয়েছে।`) }} />
        </Panel>
      )}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className={`font-serif text-3xl font-bold text-brand ${expense.voided_at ? 'line-through' : ''}`}>{money(expense.amount)}</div>
          {expense.voided_at ? <Badge tone="bad">বাতিল</Badge> : <Badge tone={EXPENSE_STATUS[expense.status].tone}>{EXPENSE_STATUS[expense.status].label}</Badge>}
        </div>
        {expense.voided_at ? (
          <ErrorNotice>{expense.voided_by} বাতিল করেছেন। কারণ: {expense.void_reason}</ErrorNotice>
        ) : (
          <p>রসিদে ব্যাখ্যা {money(expense.itemized)} · ফেরত {money(expense.returned)} · অব্যাখ্যাত <strong className="text-brand">{money(expense.unexplained)}</strong></p>
        )}
        <dl className="grid gap-x-8 sm:grid-cols-2">{facts.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>)}</dl>
        <FileLinks ids={expense.file_ids} label="ভাউচার" />
        <div className="flex flex-wrap items-center gap-3">
          {mayExplain && isOpen && <Button disabled={!isZero(expense.unexplained)} onClick={() => { setError(null); api.post(`/admin/expenses/${expense.id}/settle`).then(() => onDone('হিসাব সম্পন্ন হয়েছে।'), (caught: unknown) => setError(asApiError(caught).message)) }}>সম্পন্ন করুন</Button>}
          {mayExplain && isOpen && !isZero(expense.unexplained) && <span className="text-sm text-muted">রসিদ + ফেরত = রিলিজ হলে তবেই সম্পন্ন করা যাবে।</span>}
          {!expense.voided_at && !expense.is_mine && voidRelease && <Button variant="chip" onClick={voidRelease}>রিলিজ বাতিল</Button>}
        </div>
      </Panel>
      <Panel title="খরচের বিবরণ">
        <Table head={['তারিখ', 'খাত', 'বিবরণ', 'দোকান / প্রাপক', 'রসিদ', 'অঙ্ক', 'অবস্থা']} empty={expense.items.length === 0}>
          {expense.items.map((item) => (
            <tr key={item.id}>
              <td>{date(item.item_date)}</td>
              <td>{item.category}</td>
              <td className={struck(item)}>{item.description}</td>
              <td>{item.vendor ?? '—'}</td>
              <td>{item.receipt_no ?? '—'}<FileLinks ids={item.file_ids} label="ফাইল" /></td>
              <td className={`font-semibold ${struck(item)}`}>{money(item.amount)}</td>
              <td><EntryState entry={item} onVoid={voidButton(`expense-items/${item.id}`, item.description)} /></td>
            </tr>
          ))}
        </Table>
      </Panel>
      {expense.returns.length > 0 && (
        <Panel title="ফেরত আসা টাকা">
          <Table head={['তারিখ', 'অ্যাকাউন্ট', 'নোট', 'স্লিপ', 'অঙ্ক', 'অবস্থা']} empty={false}>
            {expense.returns.map((entry) => (
              <tr key={entry.id}>
                <td>{date(entry.returned_on)}</td>
                <td>{entry.account_name}</td>
                <td>{entry.note ?? '—'}</td>
                <td><FileLinks ids={entry.file_ids} label="স্লিপ" /></td>
                <td className={`font-semibold ${struck(entry)}`}>{money(entry.amount)}</td>
                <td><EntryState entry={entry} onVoid={voidButton(`fund-returns/${entry.id}`, `ফেরত ${money(entry.amount)}`)} /></td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}
      {mayExplain && isOpen && !isZero(expense.unexplained) && <Explain expense={expense} mayAddCategory={mayAddCategory} onSaved={onDone} />}
    </>
  )
}

export function ExpensePage({ mayExplain, mayVoid, mayAddCategory }: { mayExplain: boolean; mayVoid: boolean; mayAddCategory: boolean }) {
  const { id = '' } = useParams()
  const { state, reload } = useApi<Data<ExpenseDetails>>(`/admin/expenses/${encodeURIComponent(id)}`)
  return (
    <>
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <Details expense={data} mayExplain={mayExplain} mayVoid={mayVoid} mayAddCategory={mayAddCategory} onDone={(text) => { toast.success(text); reload() }} />}</Async>
    </>
  )
}
