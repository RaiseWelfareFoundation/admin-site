import { useState } from 'react'
import { toast } from 'react-toastify'
import { DownloadLink } from '@components/DownloadLink'
import { FileLinks } from '@components/FileLinks'
import { Form } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, Checkbox, Fields, PageTitle, Panel, Table, TextField, TextLink } from '@components/ui'
import { api } from '@libraries/api'
import { withoutEmptyFiles } from '@libraries/formData'
import { date, day, isZero, money, month } from '@libraries/format'
import type { ClosedMonth, Closing, Data, MatchedAccount } from '@libraries/types'
import { useApi } from '@libraries/useApi'

type Status = NonNullable<Closing['status']>

const CHECKS: { key: keyof Status['checks']; label: string }[] = [
  { key: 'has_ended', label: 'মাস শেষ হয়েছে' },
  { key: 'is_next', label: 'আগের মাস বন্ধ আছে' },
  { key: 'all_matched', label: 'সব অ্যাকাউন্ট মেলানো হয়েছে' },
  { key: 'matched_by_other', label: 'মিলিয়েছেন আপনি ছাড়া অন্য কেউ' },
]

function MatchForm({ account, month: value, onSaved, onCancel }: { account: MatchedAccount; month: string; onSaved: () => void; onCancel: () => void }) {
  return (
    <Form
      submitLabel="মিল সংরক্ষণ করুন"
      onCancel={onCancel}
      onSubmit={async (values) => {
        values.set('account_id', String(account.id))
        values.set('month', value)
        await api.post('/admin/closing/matchings', withoutEmptyFiles(values))
        onSaved()
      }}
    >
      <Fields>
        <TextField label="স্টেটমেন্ট বা গণনার ব্যালেন্স" name="statement_balance" inputMode="decimal" autoFocus />
        <TextField label="পার্থক্য থাকলে কারণ" name="note" maxLength={500} required={false} />
        <TextField label="স্টেটমেন্ট বা গণনার কাগজ (ঐচ্ছিক)" name="statement" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={false} />
      </Fields>
    </Form>
  )
}

function AccountRow({ account, month, mayMatch, onSaved }: { account: MatchedAccount; month: string; mayMatch: boolean; onSaved: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const differs = account.difference !== null && !isZero(account.difference)
  return (
    <>
      <tr>
        <td>{account.name}</td>
        <td>{account.statement_balance === null ? '—' : money(account.statement_balance)}</td>
        <td>{money(account.book_balance)}</td>
        <td className={differs ? 'font-semibold text-brand' : ''}>{account.difference === null ? '—' : money(account.difference)}{account.note && <div className="text-sm font-normal text-muted">{account.note}</div>}</td>
        <td>
          <Badge tone={!account.is_matched ? 'wait' : differs ? 'bad' : 'good'}>{!account.is_matched ? (account.statement_balance === null ? 'মেলানো হয়নি' : 'আবার মেলান') : differs ? 'পার্থক্য আছে' : 'মিলেছে'}</Badge>
          {account.matched_by && <div className="text-sm text-muted">{account.matched_by}</div>}
        </td>
        <td>{account.file_id ? <FileLinks ids={[account.file_id]} label="ফাইল" /> : '—'}</td>
        <td>{mayMatch && <Button size="small" variant="chip" onClick={() => setIsOpen(!isOpen)}>মেলান</Button>}</td>
      </tr>
      {isOpen && <tr><td colSpan={7}><MatchForm account={account} month={month} onCancel={() => setIsOpen(false)} onSaved={() => { setIsOpen(false); onSaved() }} /></td></tr>}
    </>
  )
}

function CloseStep({ status, onClosed }: { status: Status; onClosed: () => void }) {
  const isReady = CHECKS.every(({ key }) => status.checks[key])
  return (
    <Panel title={`ধাপ ২: ${month(status.month)} বন্ধ করুন`}>
      <ul className="flex flex-col gap-2">
        {CHECKS.map(({ key, label }) => <li key={key} className="flex items-center gap-3"><Badge tone={status.checks[key] ? 'good' : 'bad'}>{status.checks[key] ? 'হ্যাঁ' : 'না'}</Badge>{label}</li>)}
      </ul>
      <ul className="list-disc pl-6 text-base text-muted">
        <li>ওই মাসের তারিখে আর কোনো এন্ট্রি বসবে না, সুপার অ্যাডমিনও পারবেন না।</li>
        <li>পুরনো ভুল ধরা পড়লে সংশোধন চলতি মাসে দেখাবে, স্বাক্ষরিত রিপোর্ট বদলাবে না।</li>
        <li>একবার বন্ধ হলে আর খোলা যায় না।</li>
      </ul>
      {isReady && (
        <Form submitLabel={`${month(status.month)} বন্ধ করুন`} onSubmit={async () => { await api.post('/admin/closing', { month: status.month }); onClosed() }}>
          <Checkbox label="আমি সব অ্যাকাউন্টের মিল দেখেছি এবং মাসটি চিরতরে বন্ধ করতে চাই" name="sure" required />
        </Form>
      )}
    </Panel>
  )
}

function ClosedMonths({ closed, mayDownload }: { closed: ClosedMonth[]; mayDownload: boolean }) {
  return (
    <Panel title="বন্ধ মাসের তালিকা">
      <Table head={['মাস', 'মোট এসেছে', 'মোট গেছে', 'শেষ জের', 'কে, কবে', 'ডিজিটাল ছাপ', '']} empty={closed.length === 0}>
        {closed.map((period) => (
          <tr key={period.id}>
            <td className="whitespace-nowrap">{month(period.period_end)}</td>
            <td>{money(period.total_in)}</td><td>{money(period.total_out)}</td><td>{money(period.closing_balance)}</td>
            <td>{period.closed_by_name ?? '—'}<div className="text-sm text-muted">{day(period.closed_at)}</div></td>
            <td><code className="text-sm" title={period.ledger_hash}>{period.ledger_hash.slice(0, 8)}…{period.ledger_hash.slice(-3)}</code><div><Badge tone={period.is_unchanged ? 'good' : 'bad'}>{period.is_unchanged ? '✓ অপরিবর্তিত' : '✗ বদলে গেছে'}</Badge></div></td>
            <td><div className="flex flex-col items-start gap-2"><TextLink to={`/reports?from=${period.period_start}&to=${period.period_end}`}>রিপোর্ট →</TextLink>{mayDownload && <DownloadLink path={`closing/${period.id}/package`}>অডিট প্যাকেজ (ZIP)</DownloadLink>}</div></td>
          </tr>
        ))}
      </Table>
    </Panel>
  )
}

export function ClosingPage({ mayMatch, mayClose, mayDownload }: { mayMatch: boolean; mayClose: boolean; mayDownload: boolean }) {
  const { state, reload } = useApi<Data<Closing>>('/admin/closing')
  const saved = (text: string) => { toast.success(text); reload() }
  return (
    <>
      <PageTitle title="ব্যাংক মিল ও মাস বন্ধ" text="প্রতি মাসে ব্যাংকের কাগজের সঙ্গে আমাদের হিসাব মিলিয়ে মাস বন্ধ করা হয়" />
      <Async state={state} skeleton={<PanelSkeleton />}>
        {({ data: { status, closed } }) => (
          <>
            {status && !status.checks.has_ended && <p className="text-muted">{month(status.month)} এখনো চলছে। মাস শেষ হলে মেলানো ও বন্ধ করা যাবে।</p>}
            {status?.checks.has_ended && (
              <>
                <Panel title={`ধাপ ১: ${month(status.month)}, মাসের শেষ দিনের মিল (${date(status.period_end)})`}>
                  <Table head={['অ্যাকাউন্ট', 'স্টেটমেন্ট / গণনা', 'আমাদের হিসাব', 'পার্থক্য', 'অবস্থা', 'প্রমাণ', '']} empty={status.accounts.length === 0}>
                    {status.accounts.map((account) => <AccountRow key={account.id} account={account} month={status.month} mayMatch={mayMatch} onSaved={() => saved('মিল সংরক্ষণ হয়েছে।')} />)}
                  </Table>
                  <p className="text-sm text-muted">"আমাদের হিসাব" খতিয়ান থেকে নিজে আসে, লেখা যায় না। ব্যাংক চার্জ, ক্যাশ-আউট ও গেটওয়ে ফি পরিচালনা তহবিলের খরচ হিসেবে রিকোজিশন দিয়ে তোলা হয়।</p>
                </Panel>
                {mayClose && <CloseStep status={status} onClosed={() => saved('মাস বন্ধ হয়েছে।')} />}
              </>
            )}
            <ClosedMonths closed={closed} mayDownload={mayDownload} />
          </>
        )}
      </Async>
    </>
  )
}
