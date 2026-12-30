import { Form } from '@components/Form'
import { Fields, SelectField, TextField } from '@components/ui'
import { api } from '@libraries/api'
import { toJson } from '@libraries/formData'
import type { Data, DonationSource, DonorKind } from '@libraries/types'

interface Props {
  kinds: DonorKind[]
  /** Fixed when it is added from the income form. */
  type?: string
  /** The one to correct; its type cannot change. */
  source?: DonationSource
  onSaved: (source: DonationSource) => void
  onCancel: () => void
}

export function DonationSourceForm({ kinds, type, source, onSaved, onCancel }: Props) {
  async function save(values: FormData) {
    const body = toJson(values)
    const { data } = source
      ? await api.patch<Data<DonationSource>>(`/admin/donation-sources/${source.id}`, { ...body, is_active: body.is_active === '1' })
      : await api.post<Data<DonationSource>>('/admin/donation-sources', { type, ...body })
    onSaved(data)
  }

  return (
    <Form submitLabel={source ? 'সংরক্ষণ করুন' : 'যোগ করুন'} onCancel={onCancel} onSubmit={save}>
      <Fields>
        {!source && !type && (
          <SelectField label="ধরন (পরে বদলানো যাবে না)" name="type" required defaultValue="">
            <option value="" disabled>বেছে নিন</option>
            {kinds.filter((kind) => kind.needs_source).map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
          </SelectField>
        )}
        <TextField label="নাম" name="name" maxLength={150} defaultValue={source?.name} placeholder="যেমন ঈদুল আযহা কালেকশন ২০২৬" autoFocus />
        <TextField label="মোবাইল নম্বর (ঐচ্ছিক)" name="mobile" type="tel" required={false} defaultValue={source?.mobile ?? ''} placeholder="01XXXXXXXXX" hint="দিলে প্রতিটি দানের রসিদ SMS-এ যাবে" />
        {source && (
          <SelectField label="অবস্থা" name="is_active" defaultValue={source.is_active ? '1' : '0'}>
            <option value="1">চালু</option>
            <option value="0">বন্ধ (আয়ের ফর্মে দেখাবে না)</option>
          </SelectField>
        )}
      </Fields>
    </Form>
  )
}
