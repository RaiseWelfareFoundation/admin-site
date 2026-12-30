import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import { RequisitionForm } from '@components/RequisitionForm'
import { Stats } from '@components/Stats'
import { StatsSkeleton } from '@components/skeletons'
import { Async, Badge, Button, PageTitle, Pagination, Panel, Table, Tabs, TextLink } from '@components/ui'
import { api } from '@libraries/api'
import { bn, money, REQUISITION_STATUS } from '@libraries/format'
import type { Data, Requisition, RequisitionPage, SessionUser } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const FILTERS = [
  { value: '', label: 'সব' }, { value: 'my_vote=1', label: 'আমার ভোট বাকি' }, { value: 'status=draft', label: 'খসড়া' }, { value: 'status=submitted', label: 'অপেক্ষায়' },
  { value: 'status=approved', label: 'অনুমোদিত' }, { value: 'status=rejected', label: 'প্রত্যাখ্যাত' }, { value: 'status=cancelled', label: 'বাতিল' }, { value: 'status=closed', label: 'বন্ধ' },
] as const

export function RequisitionsPage({ user }: { user: SessionUser }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [isAdding, setIsAdding] = useState(false)
  const filter = FILTERS.find(({ value }) => value === params.get('show'))?.value ?? ''
  const { state } = useApi<RequisitionPage>(`/admin/requisitions?page=${Number(params.get('page')) || 1}&${filter}`)

  async function create(values: Record<string, unknown>) {
    const { data } = await api.post<Data<Requisition>>('/admin/requisitions', values)
    await navigate(`/requisitions/${data.id}`)
    toast.success('রিকোজিশনের খসড়া সংরক্ষণ হয়েছে।')
  }

  return (
    <>
      <PageTitle title="রিকোজিশন" text="কোনো ব্যয়ের আগে কেন, কত ও কার অনুরোধে তা এখানে লিখিত থাকে">
        {user.permissions.includes('requisition.create') && <Button onClick={() => setIsAdding(!isAdding)}>{isAdding ? 'বন্ধ করুন' : '+ নতুন রিকোজিশন'}</Button>}
      </PageTitle>
      {isAdding && <Panel title="নতুন রিকোজিশন"><RequisitionForm onSave={create} /></Panel>}
      <Async state={state} skeleton={<StatsSkeleton />}>
        {({ data, meta, counts }) => (
          <>
            <Stats
              stats={[
                { label: 'অনুমোদনের অপেক্ষায়', value: `${bn(counts.submitted)}টি`, note: `মোট ${money(counts.submitted_amount)}` },
                { label: 'অনুমোদিত, ব্যয় চলছে', value: `${bn(counts.approved)}টি`, note: `রিলিজ বাকি ${money(counts.approved_remaining)}` },
                { label: 'আপনার ভোটের অপেক্ষায়', value: `${bn(counts.my_votes)}টি`, to: '/requisitions?show=my_vote%3D1' },
              ]}
            />
            <Panel>
              <Tabs options={[...FILTERS]} value={filter} onChange={(show) => setParams(show ? { show } : {})} />
              <Table head={['নম্বর', 'শিরোনাম', 'প্রকল্প', 'আবেদনকারী', 'পরিমাণ', 'অনুমোদন', 'অবস্থা']} empty={data.length === 0}>
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap"><TextLink to={`/requisitions/${row.id}`}>{row.req_no}</TextLink></td>
                    <td><TextLink to={`/requisitions/${row.id}`}>{row.title}</TextLink>{row.my_vote === 'pending' && row.status === 'submitted' && <div><Badge tone="wait">আপনার ভোট দরকার</Badge></div>}</td>
                    <td>{row.project.title}</td>
                    <td>{row.requested_by}</td>
                    <td className="font-semibold">{money(row.amount)}</td>
                    <td>{row.approvals_needed ? `${bn(row.approvals_received)}/${bn(row.approvals_needed)}` : '—'}</td>
                    <td><Badge tone={REQUISITION_STATUS[row.status].tone}>{REQUISITION_STATUS[row.status].label}</Badge></td>
                  </tr>
                ))}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={(page) => setParams({ ...(filter && { show: filter }), page: String(page) })} />
            </Panel>
          </>
        )}
      </Async>
    </>
  )
}
