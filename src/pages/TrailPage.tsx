import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { AuditTable } from '@components/AuditTable'
import { FileLinks } from '@components/FileLinks'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, PageTitle, Panel, Table } from '@components/ui'
import { fileUrl } from '@libraries/api'
import { bn, date, EXPENSE_STATUS, isZero, moment, money, REQUISITION_STATUS, donorKind } from '@libraries/format'
import type { Data, Entry, ExpenseDetails, Income, RequisitionDetails, Trail, Transfer } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function Facts({ facts }: { facts: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
      {facts.map(([label, value]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
    </dl>
  )
}

function Voided({ entry }: { entry: Pick<Entry, 'voided_at' | 'voided_by' | 'void_reason'> }) {
  if (!entry.voided_at) return null
  return <div className="text-sm text-brand"><Badge tone="bad">বাতিল</Badge> {entry.void_reason} · {entry.voided_by}, {moment(entry.voided_at)}</div>
}

function Request({ requisition }: { requisition: RequisitionDetails }) {
  const decided = { approved: 'অনুমোদন', rejected: 'প্রত্যাখ্যান', pending: 'এখনো ভোট দেননি' }
  return (
    <>
      <Panel title={`১. আবেদন: ${bn(requisition.req_no)}`}>
        <Facts facts={[
          ['কে চেয়েছেন', requisition.requested_by ?? '—'], ['কবে', requisition.submitted_at ? moment(requisition.submitted_at) : '—'], ['প্রকল্প', requisition.project.title],
          ['কেন', `${requisition.title}: ${requisition.purpose}`], ['কত', money(requisition.amount)], ['তখন প্রকল্পে ব্যয়যোগ্য ছিল', requisition.available_at_submit ? money(requisition.available_at_submit) : '—'],
          ['অবস্থা', REQUISITION_STATUS[requisition.status].label],
        ]} />
      </Panel>
      <Panel title={`২. অনুমোদন: ${bn(requisition.approvals_needed)} জনের ${bn(requisition.approvals_received)} জন`}>
        <Table head={['কে', 'সিদ্ধান্ত', 'কখন', 'মন্তব্য']} empty={requisition.approvals.length === 0}>
          {requisition.approvals.map((vote) => (
            <tr key={vote.approver_id}>
              <td>{vote.full_name ?? '—'}</td>
              <td><Badge tone={vote.decision === 'approved' ? 'good' : vote.decision === 'rejected' ? 'bad' : 'wait'}>{decided[vote.decision]}</Badge></td>
              <td>{vote.decided_at ? moment(vote.decided_at) : '—'}</td>
              <td>{vote.note ?? '—'}</td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  )
}

function Release({ expense }: { expense: ExpenseDetails }) {
  return (
    <Panel title={`৩. ফান্ড রিলিজ: ${bn(expense.voucher_no)}`}>
      <Voided entry={expense} />
      <Facts facts={[
        ['কে দিয়েছেন', expense.created_by ?? '—'], ['কবে', date(expense.spent_on)], ['টাকা', money(expense.amount)], ['কোন অ্যাকাউন্ট থেকে', expense.account_name],
        ['কার কাছে', expense.released_to ?? '—'], ['চেক বা TrxID', expense.reference_no ?? '—'], ['অবস্থা', EXPENSE_STATUS[expense.status].label],
        ['রসিদে ব্যাখ্যা + ফেরত', `${money(expense.itemized)} + ${money(expense.returned)}`],
        ['অব্যাখ্যাত', <span key="left" className={isZero(expense.unexplained) ? 'text-success' : 'text-brand'}>{money(expense.unexplained)}</span>],
      ]} />
      <FileLinks ids={expense.file_ids} label="ভাউচার" />
      <h3 className="text-lg">রসিদসহ খরচের বিবরণ</h3>
      <Table head={['তারিখ', 'বিবরণ', 'দোকান / প্রাপক', 'রসিদ নং', 'টাকা', 'ফাইল']} empty={expense.items.length === 0}>
        {expense.items.map((item) => (
          <tr key={item.id}>
            <td className="whitespace-nowrap">{date(item.item_date)}</td>
            <td>{item.description}<div className="text-sm text-muted">{item.category}</div><Voided entry={item} /></td>
            <td>{item.vendor ?? '—'}</td><td>{item.receipt_no ?? '—'}</td><td className="font-semibold">{money(item.amount)}</td>
            <td><FileLinks ids={item.file_ids} label="রসিদ" /></td>
          </tr>
        ))}
      </Table>
      {expense.returns.length > 0 && (
        <>
          <h3 className="text-lg">ফেরত আসা টাকা</h3>
          <Table head={['তারিখ', 'অ্যাকাউন্ট', 'টাকা', 'ফাইল']} empty={false}>
            {expense.returns.map((back) => (
              <tr key={back.id}><td>{date(back.returned_on)}<Voided entry={back} /></td><td>{back.account_name}</td><td className="font-semibold">{money(back.amount)}</td><td><FileLinks ids={back.file_ids} label="স্লিপ" /></td></tr>
            ))}
          </Table>
        </>
      )}
    </Panel>
  )
}

function IncomeFacts({ income }: { income: Income }) {
  return (
    <Panel title={`আয়: ${bn(income.receipt_no)}`}>
      <Voided entry={income} />
      <Facts facts={[
        ['দাতা', income.donor.full_name ?? income.donor.mobile ?? 'অজ্ঞাতনামা'], ['টাকা', money(income.amount)], ['কবে এসেছে', date(income.received_on)], ['প্রকল্প', income.project.title],
        ['অ্যাকাউন্ট', income.account_name], ['পরিচালনা (১৫%)', money(income.overhead_amount)], ['দাতার ধরন', donorKind(income)], ['TrxID', income.trx_id ?? '—'],
        ['নোট', income.note ?? '—'], ['কে লিখেছেন', income.created_by ?? '—'],
      ]} />
    </Panel>
  )
}

function TransferFacts({ transfer }: { transfer: Transfer }) {
  return (
    <Panel title={`ট্রান্সফার: ${bn(transfer.transfer_no)}`}>
      <Voided entry={transfer} />
      <Facts facts={[
        ['কোথা থেকে কোথায়', `${transfer.from} → ${transfer.to}`], ['টাকা', money(transfer.amount)], ['কবে', date(transfer.transferred_on)],
        ['কারণ', transfer.note ?? '—'], ['চেক বা TrxID', transfer.reference_no ?? '—'], ['কে লিখেছেন', transfer.created_by ?? '—'],
      ]} />
    </Panel>
  )
}

export function TrailPage() {
  const { number = '' } = useParams()
  const { state } = useApi<Data<Trail>>(`/admin/trail/${encodeURIComponent(number)}`)
  return (
    <>
      <PageTitle title={`লেনদেনের পূর্ণ পথ: ${bn(number)}`} text="কে চেয়েছেন, কে অনুমোদন দিয়েছেন, টাকা কোথায় গেছে, প্রমাণ কী" />
      <Async state={state} skeleton={<PanelSkeleton />}>
        {({ data }) => (
          <>
            {data.requisition && <Request requisition={data.requisition} />}
            {data.expenses?.map((expense) => <Release key={expense.id} expense={expense} />)}
            {data.income && <IncomeFacts income={data.income} />}
            {data.transfer && <TransferFacts transfer={data.transfer} />}
            <Panel title="ফাইলের সত্যতা">
              <p className="text-sm text-muted">আপলোডের সময় প্রতিটি ফাইলের একটি ডিজিটাল ছাপ রাখা হয়। এখন আবার মিলিয়ে দেখা হয়েছে।</p>
              <Table head={['ফাইল', 'আপলোড', 'ফল']} empty={data.files.length === 0}>
                {data.files.map((file) => (
                  <tr key={file.id}>
                    <td><a href={fileUrl(file.id)} target="_blank" rel="noreferrer" className="text-brand underline">ফাইল {bn(file.id)}</a></td>
                    <td>{moment(file.uploaded_at)}</td>
                    <td><Badge tone={file.is_intact ? 'good' : 'bad'}>{file.is_intact ? '✓ অপরিবর্তিত' : '✗ বদলে গেছে বা হারিয়েছে'}</Badge></td>
                  </tr>
                ))}
              </Table>
            </Panel>
            <Panel title="এই লেনদেনের লগ"><AuditTable entries={data.log} /></Panel>
          </>
        )}
      </Async>
    </>
  )
}
