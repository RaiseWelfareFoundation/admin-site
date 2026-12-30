import { useSearchParams } from 'react-router'
import { DownloadLink } from '@components/DownloadLink'
import { Form } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Button, Fields, PageTitle, Panel, SelectField, Table, Tabs, TextField } from '@components/ui'
import { toQuery } from '@libraries/formData'
import { bn, date, money, month } from '@libraries/format'
import type { Data, Options, Report } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const REPORTS = [
  { value: 'projects', label: 'প্রকল্প' }, { value: 'monthly', label: 'মাস' }, { value: 'accounts', label: 'অ্যাকাউন্ট' }, { value: 'donors', label: 'দাতা' },
  { value: 'funds', label: 'সীমাবদ্ধ ও ঘাটতি' }, { value: 'requisitions', label: 'রিকোজিশন' }, { value: 'operating', label: 'পরিচালনা তহবিল' },
]
const BY_PROJECT = ['projects', 'monthly', 'donors', 'requisitions']

function show(value: string | number | null, type: Report['columns'][number]['type']): string {
  if (value === null) return '—'
  if (type === 'money') return money(String(value))
  return type === 'month' ? month(String(value)) : type === 'count' ? bn(value) : String(value)
}

function ReportTable({ report }: { report: Report }) {
  return (
    <Panel title={report.title}>
      <p className="text-base text-muted">{date(report.range.from)} – {date(report.range.to)}</p>
      <Table head={report.columns.map(({ label }) => label)} empty={report.rows.length === 0}>
        {report.rows.map((row, index) => <tr key={index}>{report.columns.map(({ key, type }) => <td key={key}>{show(row[key], type)}</td>)}</tr>)}
      </Table>
      {report.ledger_hash && <p className="text-sm break-all text-muted">এই মাস বন্ধ। ডিজিটাল ছাপ: {report.ledger_hash}</p>}
    </Panel>
  )
}

export function ReportsPage() {
  const [params, setParams] = useSearchParams()
  const { report: chosen = 'projects', ...filters } = Object.fromEntries(params)
  const query = new URLSearchParams(filters).toString()
  const { state } = useApi<Data<Report>>(`/admin/reports/${encodeURIComponent(chosen)}?${query}`)
  const options = useApi<Data<Options>>('/admin/options').state
  return (
    <>
      <PageTitle title="রিপোর্ট" text="সব সংখ্যা খতিয়ান থেকে সরাসরি আসে">
        <div className="flex gap-3 print:hidden">
          <DownloadLink path={`reports/${encodeURIComponent(chosen)}/export?${query}`}>Excel (CSV) নামান</DownloadLink>
          <Button size="small" onClick={() => window.print()}>প্রিন্ট / PDF</Button>
        </div>
      </PageTitle>
      <div className="flex flex-col gap-4 print:hidden">
        <Tabs options={REPORTS} value={chosen} onChange={(report) => setParams({ ...filters, report })} />
        <Panel>
          <Async state={options}>
            {({ data }) => (
              <Form key={query} submitLabel="দেখুন" onSubmit={async (values) => setParams({ ...toQuery(values), report: chosen })}>
                <Fields>
                  <TextField label="শুরু" name="from" type="date" required={false} defaultValue={filters.from} />
                  <TextField label="শেষ" name="to" type="date" required={false} defaultValue={filters.to} />
                  {BY_PROJECT.includes(chosen) && <SelectField label="প্রকল্প" name="project_id" defaultValue={filters.project_id}><option value="">সব</option>{data.projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</SelectField>}
                </Fields>
              </Form>
            )}
          </Async>
        </Panel>
      </div>
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <ReportTable report={data} />}</Async>
    </>
  )
}
