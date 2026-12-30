import { useState } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { ImageUpload } from '@components/ImageUpload'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, Checkbox, Fields, PageTitle, Panel, SelectField, TextField } from '@components/ui'
import { api, fileUrl } from '@libraries/api'
import { METHOD_LABEL, money } from '@libraries/format'
import { toJson } from '@libraries/formData'
import type { Account, AccountType, Data } from '@libraries/types'
import { useApi } from '@libraries/useApi'

const TYPES: AccountType[] = ['bank', 'bkash', 'nagad', 'cash', 'gateway', 'other']

function AccountForm({ account, onSubmit, onCancel }: { account?: Account; onSubmit: (values: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  const [type, setType] = useState<string>(account?.type ?? 'bank')
  const isBank = type === 'bank'
  return (
    <Form submitLabel="সংরক্ষণ করুন" onCancel={onCancel} onSubmit={(values) => onSubmit(toJson(values, account ? ['is_public', 'is_active'] : ['is_public']))}>
      <Fields>
        {!account && (
          <SelectField label="ধরন (পরে বদলানো যাবে না)" name="type" value={type} onChange={(event) => setType(event.target.value)}>{TYPES.map((type) => <option key={type} value={type}>{METHOD_LABEL[type]}</option>)}</SelectField>
        )}
        <TextField label="তালিকায় যে নাম দেখাবে" name="name" maxLength={120} defaultValue={account?.name} />
        <TextField label={isBank ? 'অ্যাকাউন্ট নম্বর' : 'অ্যাকাউন্ট বা মোবাইল নম্বর'} name="account_no" maxLength={40} required={isBank} defaultValue={account?.account_no ?? ''} />
        {isBank && (
          <>
            <TextField label="ব্যাংকের নাম" name="bank_name" maxLength={120} defaultValue={account?.bank_name ?? ''} />
            <TextField label="অ্যাকাউন্টের নাম (ব্যাংকে যেমন আছে)" name="account_name" maxLength={150} defaultValue={account?.account_name ?? ''} />
            <TextField label="শাখা" name="branch" maxLength={120} defaultValue={account?.branch ?? ''} />
            <TextField label="রাউটিং নম্বর (৯ অঙ্ক)" name="routing_no" inputMode="numeric" maxLength={20} defaultValue={account?.routing_no ?? ''} />
            <TextField label="SWIFT কোড (থাকলে; ওয়েবসাইটে দেখানো হয় না)" name="swift_code" maxLength={20} required={false} defaultValue={account?.swift_code ?? ''} />
          </>
        )}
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
    <Panel title={account.name}>
      <div className="flex flex-wrap items-center gap-6">
        {account.qr_file_id && <img src={fileUrl(account.qr_file_id)} alt="পেমেন্ট QR" className="size-32 rounded-lg border border-line object-contain" />}
        <div>
          <div className="text-sm text-muted">{METHOD_LABEL[account.type]} · {account.account_no ?? '—'} · আইডি {account.id}</div>
          {account.bank_name && <div className="text-sm text-muted">{account.bank_name}, {account.branch} শাখা · {account.account_name}</div>}
          {account.routing_no && <div className="text-sm text-muted">রাউটিং {account.routing_no}{account.swift_code && ` · SWIFT ${account.swift_code}`}</div>}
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
  const { state, reload } = useApi<Data<Account[]>>('/admin/accounts')
  const saved = () => { toast.success('সংরক্ষণ হয়েছে।'); setIsAdding(false); reload() }
  return (
    <>
      <PageTitle title="অ্যাকাউন্ট" text="ব্যাংক, বিকাশ, নগদ ও হাতের টাকা। ব্যালেন্স হিসাব থেকে নিজে আসে, লেখা যায় না">
        <Button onClick={() => setIsAdding(!isAdding)}>+ নতুন অ্যাকাউন্ট</Button>
      </PageTitle>
      {isAdding && <Panel title="নতুন অ্যাকাউন্ট"><AccountForm onCancel={() => setIsAdding(false)} onSubmit={async (values) => { await api.post('/admin/accounts', values); saved() }} /></Panel>}
      <Async state={state} skeleton={<PanelSkeleton />}>
        {({ data }) => (data.length ? <div className="grid items-start gap-6 xl:grid-cols-2">{data.map((account) => <AccountPanel key={account.id} account={account} onSaved={saved} />)}</div> : <p className="text-muted">এখনো কোনো অ্যাকাউন্ট নেই।</p>)}
      </Async>
    </>
  )
}
