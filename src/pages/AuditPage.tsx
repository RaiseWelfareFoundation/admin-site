import { useSearchParams } from 'react-router'
import { AuditTable } from '@components/AuditTable'
import { Form } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Fields, PageTitle, Pagination, Panel, SelectField, TextField } from '@components/ui'
import { CHECK_LABEL } from '@libraries/audit'
import { toQuery } from '@libraries/formData'
import type { AuditPageData } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const GROUPS = [['income', 'আয় ও দান'], ['spending', 'রিকোজিশন ও ব্যয়'], ['books', 'অ্যাকাউন্ট, মিল ও মাস বন্ধ'], ['access', 'ব্যবহারকারী ও পারমিশন'], ['files', 'ফাইল']]

export function AuditPage() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const { state } = useApi<AuditPageData>(`/admin/audit-logs?${query}`)
  const field = (name: string) => params.get(name) ?? ''
  return (
    <>
      <PageTitle title="অডিট লগ" text="কে, কখন, কী বদলেছেন সব এখানে লেখা থাকে। লগ শুধু বাড়ে, বদলানো বা মোছা যায় না" />
      <Async state={state} skeleton={<PanelSkeleton />}>
        {({ data, meta, checks, people }) => (
          <>
            <Panel title="সিস্টেমের নিজের পরীক্ষা">
              <p className="text-sm text-muted">প্রতিবার পাতা খুললে নতুন করে চলে</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {checks.map(({ name, ok }) => <li key={name} className="flex items-center gap-3"><Badge tone={ok ? 'good' : 'bad'}>{ok ? '✓' : '✗ সমস্যা'}</Badge>{CHECK_LABEL[name] ?? name}</li>)}
              </ul>
            </Panel>
            <Panel>
              <Form key={query} submitLabel="দেখুন" onSubmit={async (values) => setParams(toQuery(values))}>
                <Fields>
                  <SelectField label="বিষয়" name="group" defaultValue={field('group')}><option value="">সব</option>{GROUPS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SelectField>
                  <SelectField label="কে" name="user_id" defaultValue={field('user_id')}><option value="">সবাই</option>{people.map(({ id, full_name }) => <option key={id} value={id}>{full_name ?? id}</option>)}</SelectField>
                  <TextField label="শুরু" name="from" type="date" required={false} defaultValue={field('from')} />
                  <TextField label="শেষ" name="to" type="date" required={false} defaultValue={field('to')} />
                </Fields>
              </Form>
              <AuditTable entries={data} />
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={(page) => setParams({ ...Object.fromEntries(params), page: String(page) })} />
            </Panel>
          </>
        )}
      </Async>
    </>
  )
}
