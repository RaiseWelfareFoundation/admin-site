import { useState, type ReactNode } from 'react'
import { asApiError } from '@libraries/api'
import { Button, ErrorNotice, TextField } from '@components/ui'

interface FormProps {
  submitLabel: string
  onSubmit: (values: FormData) => Promise<void>
  onCancel?: () => void
  /** Empty the form after saving, for entering the next one. */
  resets?: boolean
  children: ReactNode
}

/** Sends once at a time and shows the API's messages. */
export function Form({ submitLabel, onSubmit, onCancel, resets = false, children }: FormProps) {
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function submit(form: HTMLFormElement) {
    const values = new FormData(form)
    setIsSending(true)
    setMessage(null)
    try {
      await onSubmit(values)
      if (resets) form.reset()
    } catch (caught) {
      const error = asApiError(caught)
      setMessage(Object.values(error.fields).join(' ') || error.message)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void submit(event.currentTarget)
      }}
    >
      <fieldset disabled={isSending} className="flex min-w-0 flex-col gap-5">
        {message && <ErrorNotice>{message}</ErrorNotice>}
        {children}
        <div className="flex flex-wrap gap-3 *:flex-1 sm:*:flex-none">
          <Button type="submit">{isSending ? 'অপেক্ষা করুন…' : submitLabel}</Button>
          {onCancel && <Button variant="chip" onClick={onCancel}>ফিরে যান</Button>}
        </div>
      </fieldset>
    </form>
  )
}

/** For voiding and rejecting: neither can be undone, and both need a reason. */
export function ReasonForm({ label, onSubmit, onCancel }: { label: string; onSubmit: (reason: string) => Promise<void>; onCancel: () => void }) {
  return (
    <Form submitLabel={label} onCancel={onCancel} onSubmit={(values) => onSubmit(String(values.get('reason')))}>
      <TextField label="কারণ (আবশ্যিক, পরে বদলানো যাবে না)" name="reason" maxLength={300} autoFocus />
    </Form>
  )
}
