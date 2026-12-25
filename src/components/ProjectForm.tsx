import { useState } from 'react'
import { CATEGORY_LABEL, STATUS_LABEL } from '../lib/format'
import { toJson } from '../lib/formData'
import type { ProjectCategory, ProjectDetails, ProjectStatus } from '../lib/types'
import { Form } from './Form'
import { Checkbox, Fields, SelectField, TextArea, TextField } from './ui'

const CATEGORIES: ProjectCategory[] = ['education', 'service', 'relief', 'dawah', 'general']
const PROJECT_STATUSES: ProjectStatus[] = ['upcoming', 'ongoing', 'completed', 'cancelled']
const FUND_STATUSES: ProjectStatus[] = ['ongoing', 'cancelled']

/** One form for a new project or fund and for editing. The operating fund offers only its texts, as the API demands. */
export function ProjectForm({ project, onSave }: { project?: ProjectDetails; onSave: (values: Record<string, unknown>) => Promise<void> }) {
  const [kind, setKind] = useState<string>(project?.kind ?? 'project')
  const [isRestricted, setIsRestricted] = useState(project?.is_restricted ?? false)
  const isFund = kind === 'fund'
  const isOperating = project?.is_operating_fund ?? false

  return (
    <Form submitLabel="সংরক্ষণ করুন" onSubmit={(values) => onSave(toJson(values, isOperating ? ['is_public'] : ['is_public', 'is_restricted', 'overhead_applicable']))}>
      <Fields>
        {!project && (
          <>
            <SelectField label="ধরন" name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="project">প্রকল্প (শুরু ও শেষ আছে)</option>
              <option value="fund">তহবিল (সারা বছর চলে)</option>
            </SelectField>
            <TextField label="কোড (পরে বদলানো যাবে না)" name="code" placeholder={isFund ? 'F-001' : 'P-001'} maxLength={20} />
          </>
        )}
        <TextField label="নাম" name="title" maxLength={200} defaultValue={project?.title} />
        {!isOperating && (
          <>
            <SelectField label="ক্যাটাগরি" name="category" defaultValue={project?.category ?? 'general'}>{CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>)}</SelectField>
            <SelectField key={kind} label="অবস্থা" name="status" defaultValue={project?.status ?? 'ongoing'}>{(isFund ? FUND_STATUSES : PROJECT_STATUSES).map((value) => <option key={value} value={value}>{STATUS_LABEL[value]}</option>)}</SelectField>
            <TextField label="স্থান" name="location" required={false} maxLength={150} defaultValue={project?.location ?? ''} />
            {!isFund && (
              <>
                <TextField label="শুরুর তারিখ" name="start_date" type="date" required={false} defaultValue={project?.start_date ?? ''} />
                <TextField label="শেষের তারিখ" name="end_date" type="date" required={false} defaultValue={project?.end_date ?? ''} />
                <TextField label="বাজেট (৳)" name="budget" inputMode="decimal" defaultValue={project?.budget ?? '0'} />
              </>
            )}
          </>
        )}
      </Fields>
      <TextArea label="সংক্ষিপ্ত বর্ণনা (কার্ডে দেখায়)" name="summary" maxLength={500} rows={2} defaultValue={project?.summary ?? ''} />
      <TextArea label="বিস্তারিত বর্ণনা" name="description" maxLength={20000} rows={7} defaultValue={project?.description ?? ''} />
      <div className="flex flex-wrap gap-6">
        <Checkbox label="ওয়েবসাইটে দেখান" name="is_public" defaultChecked={project?.is_public} />
        {!isOperating && (
          <>
            <Checkbox label="সীমাবদ্ধ (যাকাতের মতো: টাকা অন্য কাজে যাবে না)" name="is_restricted" checked={isRestricted} onChange={(event) => setIsRestricted(event.target.checked)} />
            <Checkbox key={String(isRestricted)} label="১৫% পরিচালনা ব্যয় প্রযোজ্য" name="overhead_applicable" disabled={isRestricted} defaultChecked={!isRestricted && (project?.overhead_applicable ?? true)} />
          </>
        )}
      </div>
    </Form>
  )
}
