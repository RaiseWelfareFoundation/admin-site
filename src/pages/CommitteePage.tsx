import { useState } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { ImageUpload } from '@components/ImageUpload'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, Checkbox, Fields, PageTitle, Panel, TextArea, TextField } from '@components/ui'
import { api, fileUrl } from '@libraries/api'
import { toJson } from '@libraries/formData'
import type { CommitteeMember, Data } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function MemberForm({ member, onSubmit, onCancel }: { member?: CommitteeMember; onSubmit: (values: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  return (
    <Form submitLabel="সংরক্ষণ করুন" onCancel={onCancel} onSubmit={(values) => onSubmit(toJson(values, ['is_public']))}>
      <Fields>
        {!member && <TextField label="মোবাইল নম্বর (আগে থেকে ব্যবহারকারী হতে হবে)" name="mobile" type="tel" placeholder="01XXXXXXXXX" />}
        <TextField label="পদ" name="designation" placeholder="সভাপতি, সদস্য …" maxLength={80} defaultValue={member?.designation} />
        <TextField label="মেয়াদ শুরু" name="term_from" type="date" required={false} defaultValue={member?.term_from ?? ''} />
        <TextField label="মেয়াদ শেষ (বর্তমান হলে খালি)" name="term_to" type="date" required={false} defaultValue={member?.term_to ?? ''} />
        <TextField label="ক্রম (ছোট সংখ্যা আগে)" name="sort_order" type="number" min={0} max={1000} defaultValue={member?.sort_order ?? 100} />
      </Fields>
      <TextArea label="পরিচিতি" name="bio" maxLength={5000} defaultValue={member?.bio ?? ''} />
      <Checkbox label="ওয়েবসাইটে দেখান" name="is_public" defaultChecked={member?.is_public} />
    </Form>
  )
}

function MemberPanel({ member, onSaved }: { member: CommitteeMember; onSaved: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Panel>
      <div className="flex items-center gap-4">
        {member.photo_file_id ? <img src={fileUrl(member.photo_file_id)} alt="" className="size-20 rounded-xl object-cover" /> : <div className="size-20 rounded-xl bg-rose-soft" />}
        <div><h2 className="text-lg">{member.full_name ?? member.mobile}</h2><div className="font-semibold text-brand">{member.designation}</div><Badge tone={member.is_public ? 'good' : 'plain'}>{member.is_public ? 'দেখানো হচ্ছে' : 'গোপন'}</Badge></div>
      </div>
      {isOpen ? (
        <>
          <MemberForm member={member} onCancel={() => setIsOpen(false)} onSubmit={async (values) => { await api.patch(`/admin/committee/${member.id}`, values); setIsOpen(false); onSaved() }} />
          <ImageUpload path={`/admin/committee/${member.id}/photo`} label="ছবি" onSaved={onSaved} />
        </>
      ) : (
        <Button size="small" variant="chip" className="self-start" onClick={() => setIsOpen(true)}>সম্পাদনা ও ছবি</Button>
      )}
    </Panel>
  )
}

export function CommitteePage() {
  const [isAdding, setIsAdding] = useState(false)
  const { state, reload } = useApi<Data<CommitteeMember[]>>('/admin/committee')
  const saved = () => { toast.success('সংরক্ষণ হয়েছে।'); setIsAdding(false); reload() }
  return (
    <>
      <PageTitle title="পরিচালনা কমিটি" text="ওয়েবসাইটের কমিটি পাতায় কারা থাকবেন। মোবাইল নম্বর সাইটে দেখানো হয় না">
        <Button onClick={() => setIsAdding(!isAdding)}>+ নতুন সদস্য</Button>
      </PageTitle>
      {isAdding && <Panel title="নতুন কমিটি সদস্য"><MemberForm onCancel={() => setIsAdding(false)} onSubmit={async (values) => { await api.post('/admin/committee', values); saved() }} /></Panel>}
      <Async state={state} skeleton={<PanelSkeleton />}>
        {({ data }) => (data.length ? <div className="grid items-start gap-6 xl:grid-cols-2">{data.map((member) => <MemberPanel key={member.id} member={member} onSaved={saved} />)}</div> : <p className="text-muted">এখনো কোনো সদস্য নেই।</p>)}
      </Async>
    </>
  )
}
