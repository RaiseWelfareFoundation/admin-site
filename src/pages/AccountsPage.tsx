import { useState } from 'react'
import { Form } from '../components/Form'
import { ImageUpload } from '../components/ImageUpload'
import { Async, Badge, Button, Checkbox, Fields, PageTitle, Panel, SelectField, Success, TextField } from '../components/ui'
import { api, fileUrl } from '../lib/api'
import { METHOD_LABEL, money } from '../lib/format'
import { toJson } from '../lib/formData'
import type { Account, AccountType, Data } from '../lib/types'
import { useApi } from '../lib/useApi'

const TYPES: AccountType[] = ['bank', 'bkash', 'nagad', 'cash', 'gateway', 'other']

function AccountForm({ account, onSubmit, onCancel }: { account?: Account; onSubmit: (values: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  return (
    <Form submitLabel="সংরক্ষণ করুন" onCancel={onCancel} onSubmit={(values) => onSubmit(toJson(values, account ? ['is_public', 'is_active'] : ['is_public']))}>
      <Fields>
        {!account && (
          <>
            <TextField label="কোড (পরে বদলানো যাবে না)" name="code" placeholder="A-01" maxLength={20} />
            <SelectField label="ধরন (পরে বদলানো যাবে না)" name="type" defaultValue="bank">{TYPES.map((type) => <option key={type} value={type}>{METHOD_LABEL[type]}</option>)}</SelectField>
          </>
        )}
        <TextField label="নাম" name="name" maxLength={120} defaultValue={account?.name} />
        <TextField label="অ্যাকাউন্ট বা মোবাইল নম্বর" name="account_no" maxLength={40} required={false} defaultValue={account?.account_no ?? ''} />
      </Fields>
      <div className="flex flex-wrap gap-6">
        <Checkbox label="ওয়েবসাইটের দানের পাতায় দেখান" name="is_public" defaultChecked={account?.is_public} />
        {account && <Checkbox label="চালু আছে" name="is_active" defaultChecked={account.is_active} />}
      </div>
    </Form>
  )
}

function AccountPanel({ account, onSaved }: { account: Account; onSaved: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Panel title={`${account.name} (${account.code})`}>
      <div className="flex flex-wrap items-center gap-6">
        {account.qr_file_id && <img src={fileUrl(account.qr_file_id)} alt="পেমেন্ট QR" className="size-32 rounded-lg border border-line object-contain" />}
        <div>
          <div className="text-sm text-muted">{METHOD_LABEL[account.type]} · {account.account_no ?? '—'}</div>
          <div className="font-serif text-2xl font-bold text-brand">{money(account.balance)}</div>
          <div className="flex flex-wrap gap-1"><Badge tone={account.is_public ? 'good' : 'plain'}>{account.is_public ? 'ওয়েবসাইটে আছে' : 'ওয়েবসাইটে নেই'}</Badge>{!account.is_active && <Badge tone="bad">বন্ধ</Badge>}</div>
        </div>
      </div>
      {isOpen ? (
        <>
          <AccountForm account={account} onCancel={() => setIsOpen(false)} onSubmit={async (values) => { await api.patch(`/admin/accounts/${account.id}`, values); setIsOpen(false); onSaved() }} />
          <ImageUpload path={`/admin/accounts/${account.id}/qr`} label="ব্যাংক বা প্রোভাইডারের দেওয়া QR ছবি" onSaved={onSaved} />
        </>
      ) : (
        <Button size="small" variant="chip" className="self-start" onClick={() => setIsOpen(true)}>সম্পাদনা ও QR</Button>
      )}
    </Panel>
  )
}

export function AccountsPage() {
  const [isAdding, setIsAdding] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const { state, reload } = useApi<Data<Account[]>>('/admin/accounts')
  const saved = () => { setMessage('সংরক্ষণ হয়েছে।'); setIsAdding(false); reload() }
  return (
    <>
      <PageTitle title="অ্যাকাউন্ট" text="ব্যাংক, বিকাশ, নগদ ও হাতের টাকা। ব্যালেন্স হিসাব থেকে নিজে আসে, লেখা যায় না">
        <Button onClick={() => setIsAdding(!isAdding)}>+ নতুন অ্যাকাউন্ট</Button>
      </PageTitle>
      {message && <Success>{message}</Success>}
      {isAdding && <Panel title="নতুন অ্যাকাউন্ট"><AccountForm onCancel={() => setIsAdding(false)} onSubmit={async (values) => { await api.post('/admin/accounts', values); saved() }} /></Panel>}
      <Async state={state}>
        {({ data }) => (data.length ? <div className="grid items-start gap-6 xl:grid-cols-2">{data.map((account) => <AccountPanel key={account.id} account={account} onSaved={saved} />)}</div> : <p className="text-muted">এখনো কোনো অ্যাকাউন্ট নেই।</p>)}
      </Async>
    </>
  )
}
