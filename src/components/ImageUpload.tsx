import { api } from '@libraries/api'
import { Form } from '@components/Form'
import { TextField } from '@components/ui'

export function ImageUpload({ path, label, onSaved }: { path: string; label: string; onSaved: () => void }) {
  return (
    <Form resets submitLabel="আপলোড করুন" onSubmit={async (values) => { await api.post(path, values); onSaved() }}>
      <TextField label={`${label} (JPG, PNG বা WebP, সর্বোচ্চ ৫ MB)`} name="image" type="file" accept="image/jpeg,image/png,image/webp" />
    </Form>
  )
}
