import { useSearchParams } from 'react-router'
import { DownloadLink } from '@components/DownloadLink'
import { Form } from '@components/Form'
import { LedgerTable } from '@components/LedgerTable'
import { Stats } from '@components/Stats'
import { StatsSkeleton } from '@components/skeletons'
import { Async, Fields, PageTitle, Pagination, Panel, SelectField, TextField } from '@components/ui'
import { toQuery } from '@libraries/formData'
import { date, KIND_LABEL, money } from '@libraries/format'
import type { Data, LedgerPage as Ledger, Options } from '@libraries/types'
import { useApi } from '@libraries/useApi'

export function LedgerPage() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const { state } = useApi<Ledger>(`/admin/ledger?${query}`)
  const options = useApi<Data<Options>>('/admin/options').state
  const field = (name: string) => params.get(name) ?? ''
  return (
    <>
      <PageTitle title="খতিয়ান" text="টাকার প্রতিটি নড়াচড়া এক লাইনে। কিছু মোছা হয় না: বাতিল করলে উল্টো লাইন বসে">
        <DownloadLink path={`ledger/export?${query}`}>Excel (CSV) নামান</DownloadLink>
      </PageTitle>
      <Panel>
        <Async state={options}>
          {({ data }) => (
            <Form key={query} submitLabel="দেখুন" onSubmit={async (values) => setParams(toQuery(values))}>
              <Fields>
                <TextField label="শুরু" name="from" type="date" required={false} defaultValue={field('from')} />
                <TextField label="শেষ" name="to" type="date" required={false} defaultValue={field('to')} />
                <SelectField label="অ্যাকাউন্ট" name="account_id" defaultValue={field('account_id')}><option value="">সব</option>{data.accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</SelectField>
                <SelectField label="প্রকল্প" name="project_id" defaultValue={field('project_id')}><option value="">সব</option>{data.projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</SelectField>
                <SelectField label="ধরন" name="kind" defaultValue={field('kind')}><option value="">সব</option>{Object.entries(KIND_LABEL).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}</SelectField>
              </Fields>
            </Form>
          )}
        </Async>
      </Panel>
      <Async state={state} skeleton={<StatsSkeleton />}>
        {({ data, meta, totals, range }) => (
          <>
            <Stats stats={[
              { label: 'শুরুর জের', value: money(totals.opening), note: `${date(range.from)}-এর আগে` },
              { label: 'এসেছে / গেছে', value: `${money(totals.in)} / ${money(totals.out)}`, note: 'ট্রান্সফার ছাড়া' },
              { label: 'শেষ জের', value: money(totals.closing), note: date(range.to) },
            ]} />
            <Panel>
              <LedgerTable lines={data} showBalance linked />
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={(page) => setParams({ ...Object.fromEntries(params), page: String(page) })} />
            </Panel>
          </>
        )}
      </Async>
    </>
  )
}
