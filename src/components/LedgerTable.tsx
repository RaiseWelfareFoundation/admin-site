import { bn, date, KIND_LABEL, money } from '@libraries/format'
import type { LedgerLine } from '@libraries/types'
import { Badge, Table, TextLink } from '@components/ui'

export function LedgerTable({ lines, showBalance = false, linked }: { lines: LedgerLine[]; showBalance?: boolean; linked: boolean }) {
  return (
    <Table head={['তারিখ', 'ধরন', 'দলিল', 'বিবরণ', 'অ্যাকাউন্ট', 'টাকা', ...(showBalance ? ['জের'] : [])]} empty={lines.length === 0}>
      {lines.map((line) => (
        <tr key={`${line.kind}-${line.source_id}-${line.account_name}-${line.is_reversal}`}>
          <td className="whitespace-nowrap">{date(line.entry_date)}</td>
          <td>{KIND_LABEL[line.kind]}{line.is_reversal && <div><Badge tone="bad">বাতিল</Badge></div>}</td>
          <td className="whitespace-nowrap">{linked ? <TextLink to={`/trail/${line.doc_no}`}>{bn(line.doc_no)}</TextLink> : bn(line.doc_no)}</td>
          <td className="min-w-56">
            {line.project_title ?? 'নিজেদের অ্যাকাউন্টের মধ্যে'}
            <div className="text-sm text-muted">{line.description}{line.void_reason && ` · বাতিলের কারণ: ${line.void_reason}`}{line.entered_by && ` · ${line.entered_by}`}</div>
          </td>
          <td>{line.account_name}</td>
          <td className={`font-semibold whitespace-nowrap ${line.amount.startsWith('-') ? 'text-brand' : 'text-success'}`}>{line.amount.startsWith('-') ? '' : '+'}{money(line.amount)}</td>
          {showBalance && <td className="whitespace-nowrap">{money(line.balance)}</td>}
        </tr>
      ))}
    </Table>
  )
}
