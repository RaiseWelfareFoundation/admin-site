import { useState, type ReactNode } from 'react'
import { asApiError } from '../lib/api'
import { Button, ErrorNotice } from './ui'

interface FormProps {
  submitLabel: string
  onSubmit: (values: FormData) => Promise<void>
  children: ReactNode
}

/** Sends once at a time and shows the API's messages. */
export function Form({ submitLabel, onSubmit, children }: FormProps) {
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function submit(values: FormData) {
    setIsSending(true)
    setMessage(null)
    try {
      await onSubmit(values)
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
        void submit(new FormData(event.currentTarget))
      }}
    >
      <fieldset disabled={isSending} className="flex min-w-0 flex-col gap-5">
        {message && <ErrorNotice>{message}</ErrorNotice>}
        {children}
        <Button type="submit">{isSending ? 'অপেক্ষা করুন…' : submitLabel}</Button>
      </fieldset>
    </form>
  )
}
