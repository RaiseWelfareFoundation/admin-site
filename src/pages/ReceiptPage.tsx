import { useParams } from 'react-router'
import { Logo } from '@components/Logo'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Button, ErrorNotice, PageTitle, TextLink } from '@components/ui'
import { date, METHOD_LABEL, money } from '@libraries/format'
import type { Data, Receipt } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function Paper({ receipt }: { receipt: Receipt }) {
  const facts = [
    { label: 'তারিখ', value: date(receipt.received_on) },
    { label: 'অনুদানকারী', value: receipt.donor_name ?? '—' },
    { label: 'মোবাইল', value: receipt.donor_mobile ?? '—' },
    { label: 'প্রকল্প', value: receipt.project_title },
    { label: 'পেমেন্ট মাধ্যম', value: METHOD_LABEL[receipt.method] },
    { label: 'ট্রানজেকশন আইডি', value: receipt.trx_id ?? '—' },
  ]
  return (
    <article className="max-w-3xl overflow-hidden rounded-2xl border border-line bg-white [print-color-adjust:exact] print:rounded-none print:border-0">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-brand px-8 py-6 text-white"><Logo subtitle="শিক্ষা · সেবা · দাওয়াহ" /><div className="sm:text-right"><div className="font-serif text-2xl font-bold text-gold">অনুদানের রসিদ</div><div>রসিদ নং: {receipt.receipt_no}</div></div></header>
      <div className="flex flex-col gap-5 p-8">
        {!receipt.is_valid && <ErrorNotice>এই রসিদ বাতিল হয়েছে{receipt.voided_on && ` (${date(receipt.voided_on)})`}।</ErrorNotice>}
        <div><div className="text-muted">প্রাপ্ত অর্থ</div><div className={`font-serif text-4xl font-bold text-brand ${receipt.is_valid ? '' : 'line-through'}`}>{money(receipt.amount)}</div><div className="text-muted">কথায়: {receipt.amount_in_words}</div></div>
        <dl className="divide-y divide-line border-y border-line">{facts.map(({ label, value }) => <div key={label} className="flex justify-between gap-4 py-3"><dt className="text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
        <section className="rounded-2xl bg-rose-soft p-5"><p className="font-semibold">যাচাই কোড: {receipt.check_code.slice(0, 4)}-{receipt.check_code.slice(4)}</p><p className="text-sm break-all text-muted">{receipt.check_url}</p></section>
        <div className="mt-10 self-end border-t border-muted px-8 pt-2 text-sm text-muted">কর্তৃপক্ষের স্বাক্ষর</div>
      </div>
    </article>
  )
}

export function ReceiptPage() {
  const { id = '' } = useParams()
  const { state } = useApi<Data<Receipt>>(`/admin/incomes/${encodeURIComponent(id)}/receipt`)
  return (
    <>
      <div className="print:hidden"><PageTitle title="রসিদ" text="ছাপুন অথবা PDF হিসেবে সংরক্ষণ করুন"><div className="flex items-center gap-4"><TextLink to="/incomes">← আয়</TextLink><Button size="small" onClick={() => window.print()}>প্রিন্ট বা PDF</Button></div></PageTitle></div>
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <Paper receipt={data} />}</Async>
    </>
  )
}
