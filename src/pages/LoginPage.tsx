import { useState } from 'react'
import { Navigate } from 'react-router'
import { Form } from '@components/Form'
import { Logo } from '@components/Logo'
import { Card, TextField } from '@components/ui'
import { api } from '@libraries/api'
import { publicSiteUrl } from '@libraries/foundation'
import type { Data, SessionUser } from '@libraries/types'
import { useSession } from '@sessions/context'

function StepTitle({ step, children }: { step: string; children: string }) {
  return (
    <div>
      <div className="text-sm font-semibold text-brand">{step}</div>
      <h1 className="text-2xl">{children}</h1>
    </div>
  )
}

function PasswordStep({ onDone }: { onDone: (message: string) => void }) {
  async function submit(values: FormData) {
    const { message } = await api.post<{ message: string }>('/admin/auth/login', Object.fromEntries(values))
    onDone(message)
  }
  return (
    <Card>
      <StepTitle step="ধাপ ১ / ২">লগইন করুন</StepTitle>
      <Form submitLabel="পরবর্তী" onSubmit={submit}>
        <TextField label="মোবাইল নম্বর" name="mobile" type="tel" autoComplete="username" placeholder="01XXXXXXXXX" />
        <TextField label="পাসওয়ার্ড" name="password" type="password" autoComplete="current-password" placeholder="আপনার পাসওয়ার্ড" />
      </Form>
      <p className="text-sm text-muted">
        শুধু কর্মকর্তা, অনুমোদনকারী ও নিরীক্ষকের জন্য। দাতারা <a href={`${publicSiteUrl}/login`} className="text-brand underline">ওয়েবসাইটে লগইন</a> করুন।
      </p>
    </Card>
  )
}

function CodeStep({ message, onBack }: { message: string; onBack: () => void }) {
  const { setUser } = useSession()
  async function submit(values: FormData) {
    const { data } = await api.post<Data<SessionUser>>('/admin/auth/verify', Object.fromEntries(values))
    setUser(data)
  }
  return (
    <Card>
      <StepTitle step="ধাপ ২ / ২">SMS কোড দিন</StepTitle>
      <p role="status">{message} কোডটি কাউকে বলবেন না।</p>
      <Form submitLabel="প্রবেশ করুন" onSubmit={submit}>
        <TextField label="SMS কোড" name="code" inputMode="numeric" autoComplete="one-time-code" placeholder="______" autoFocus />
      </Form>
      <button type="button" onClick={onBack} className="self-start text-[15px] font-semibold text-brand underline">← আবার শুরু করুন</button>
      <p className="text-sm text-muted">কিছুক্ষণ কাজ না করলে নিজে থেকে লগআউট হয়। প্রতিটি লগইন অডিট লগে লেখা থাকে।</p>
    </Card>
  )
}

export function LoginPage() {
  const { user } = useSession()
  const [codeMessage, setCodeMessage] = useState<string | null>(null)
  if (user) return <Navigate to="/" replace />

  return (
    <main className="flex min-h-screen flex-col items-center gap-7 bg-brand-deep px-5 py-12">
      <Logo />
      <div className="w-full max-w-[420px]">
        {codeMessage === null ? <PasswordStep onDone={setCodeMessage} /> : <CodeStep message={codeMessage} onBack={() => setCodeMessage(null)} />}
      </div>
    </main>
  )
}
