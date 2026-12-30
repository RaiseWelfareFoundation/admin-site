import { useState } from 'react'
import { toast } from 'react-toastify'
import { DonationSourceForm } from '@components/DonationSourceForm'
import { Form } from '@components/Form'
import { Async, Badge, Button, PageTitle, Pagination, Panel, Table, Tabs, TextField, TextLink } from '@components/ui'
import { bn, money } from '@libraries/format'
import type { Data, DonationSource, DonorKind, Options, Page } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function SourceLine({ source, kinds, mayEdit, onSaved }: { source: DonationSource; kinds: DonorKind[]; mayEdit: boolean; onSaved: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <tr>
        <td>{source.name}</td>
        <td>{source.type_label}</td>
        <td>{source.mobile ?? '—'}</td>
        <td><Badge tone={source.is_active ? 'good' : 'plain'}>{source.is_active ? 'চালু' : 'বন্ধ'}</Badge></td>
        <td>{money(source.total_given)}<div className="text-sm text-muted">{bn(source.donations)}টি</div></td>
        <td><div className="flex flex-col items-start gap-2">
          {source.donations > 0 && <TextLink to={`/incomes?source_id=${source.id}`}>দান দেখুন →</TextLink>}
          {mayEdit && <Button size="small" variant="chip" onClick={() => setIsOpen(!isOpen)}>সংশোধন</Button>}
        </div></td>
      </tr>
      {isOpen && (
        <tr><td colSpan={6}>
          <DonationSourceForm kinds={kinds} source={source} onCancel={() => setIsOpen(false)} onSaved={() => { setIsOpen(false); onSaved() }} />
        </td></tr>
      )}
    </>
  )
}

export function DonationSourcesPage({ mayEdit }: { mayEdit: boolean }) {
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const options = useApi<Data<Options>>('/admin/options').state
  const { state, reload } = useApi<Page<DonationSource>>(`/admin/donation-sources?page=${page}&type=${encodeURIComponent(type)}&search=${encodeURIComponent(search)}`)
  const kinds = options.status === 'ready' ? options.data.data.donor_kinds : []
  const saved = () => { toast.success('সংরক্ষণ হয়েছে।'); setIsAdding(false); reload() }

  return (
    <>
      <PageTitle title="দানের উৎস" text="যাঁরা ব্যক্তি নন: প্রতিষ্ঠান, মসজিদ, ইভেন্ট, অনলাইন ফান্ড ও অন্যান্য কালেকশন">
        {mayEdit && <Button onClick={() => setIsAdding(!isAdding)}>+ নতুন উৎস</Button>}
      </PageTitle>
      {isAdding && <Panel title="নতুন উৎস"><DonationSourceForm kinds={kinds} onCancel={() => setIsAdding(false)} onSaved={saved} /></Panel>}
      <Panel>
        <Form submitLabel="খুঁজুন" onSubmit={async (values) => { setSearch(String(values.get('search'))); setPage(1) }}>
          <div className="max-w-md"><TextField label="নাম বা মোবাইল নম্বর" name="search" required={false} /></div>
        </Form>
        <Tabs options={[{ value: '', label: 'সব' }, ...kinds.filter((kind) => kind.needs_source).map(({ key, label }) => ({ value: key, label }))]} value={type} onChange={(next) => { setType(next); setPage(1) }} />
        <Async state={state}>
          {({ data, meta }) => (
            <>
              <Table head={['নাম', 'ধরন', 'মোবাইল', 'অবস্থা', 'মোট দান', '']} empty={data.length === 0}>
                {data.map((source) => <SourceLine key={source.id} source={source} kinds={kinds} mayEdit={mayEdit} onSaved={saved} />)}
              </Table>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}
