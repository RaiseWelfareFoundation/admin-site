import type { Data, Options, Requisition } from '../lib/types'
import { useApi } from '../lib/useApi'
import { Form } from './Form'
import { Async, Fields, SelectField, TextArea, TextField } from './ui'

export function RequisitionForm({ requisition, onSave, onCancel }: { requisition?: Requisition; onSave: (values: Record<string, unknown>) => Promise<void>; onCancel?: () => void }) {
  const { state } = useApi<Data<Options>>('/admin/options')
  return (
    <Async state={state}>
      {({ data }) => (
        <Form submitLabel="খসড়া সংরক্ষণ করুন" onSubmit={(values) => onSave(Object.fromEntries(values))} onCancel={onCancel}>
          <Fields>
            <TextField label="শিরোনাম" name="title" maxLength={200} placeholder="যেমন কম্বল ক্রয়" defaultValue={requisition?.title} />
            <SelectField label="প্রকল্প বা তহবিল" name="project_id" required defaultValue={requisition?.project.id ?? ''}>
              <option value="" disabled>বেছে নিন</option>
              {data.projects.map(({ id, code, title }) => <option key={id} value={id}>{title} ({code})</option>)}
            </SelectField>
            <TextField label="টাকার পরিমাণ (৳)" name="amount" inputMode="decimal" defaultValue={requisition?.amount} />
            <TextField label="কবে দরকার (ঐচ্ছিক)" name="needed_by" type="date" required={false} defaultValue={requisition?.needed_by ?? ''} />
          </Fields>
          <TextArea label="কেন টাকা দরকার" name="purpose" required maxLength={5000} defaultValue={requisition?.purpose} />
        </Form>
      )}
    </Async>
  )
}
