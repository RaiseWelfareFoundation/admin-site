import { ACTION_LABEL, describe, TABLE_LABEL } from '@libraries/audit'
import { bn, moment } from '@libraries/format'
import type { AuditEntry } from '@libraries/types'
import { Table } from '@components/ui'

export function AuditTable({ entries }: { entries: AuditEntry[] }) {
  return (
    <Table head={['সময়', 'কে', 'কী করেছেন', 'কোথায়', 'বিবরণ']} empty={entries.length === 0}>
      {entries.map((entry) => (
        <tr key={entry.id}>
          <td className="whitespace-nowrap">{moment(entry.created_at)}</td>
          <td>{entry.user_name ?? 'সিস্টেম'}{entry.ip && <div className="text-sm text-muted">{entry.ip}</div>}</td>
          <td className="whitespace-nowrap">{ACTION_LABEL[entry.action] ?? entry.action}</td>
          <td className="whitespace-nowrap">{TABLE_LABEL[entry.table_name] ?? entry.table_name}{entry.row_id !== null && ` #${bn(entry.row_id)}`}</td>
          <td className="min-w-64 text-sm break-words">{describe(entry)}</td>
        </tr>
      ))}
    </Table>
  )
}
