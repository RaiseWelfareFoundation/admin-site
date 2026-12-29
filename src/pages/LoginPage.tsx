import { Navigate } from 'react-router'
import { Form } from '@components/Form'
import { Logo } from '@components/Logo'
import { Card, TextField } from '@components/ui'
import { api } from '@libraries/api'
import { publicSiteUrl } from '@libraries/foundation'
import type { Data, SessionUser } from '@libraries/types'
import { useSession } from '@sessions/context'

export function LoginPage() {
  const { user, setUser } = useSession()
  if (user) return <Navigate to="/" replace />

  async function submit(values: FormData) {
    const { data } = await api.post<Data<SessionUser>>('/admin/auth/login', Object.fromEntries(values))
    setUser(data)
  }

  return (
    <main className="flex min-h-screen flex-col items-center gap-7 bg-brand-deep px-5 py-12">
      <Logo />
      <div className="w-full max-w-[420px]">
        <Card>
          <h1 className="text-2xl">লগইন করুন</h1>
          <Form submitLabel="প্রবেশ করুন" onSubmit={submit}>
            <TextField label="মোবাইল নম্বর" name="mobile" type="tel" autoComplete="username" placeholder="01XXXXXXXXX" />
            <TextField label="পাসওয়ার্ড" name="password" type="password" autoComplete="current-password" placeholder="আপনার পাসওয়ার্ড" />
          </Form>
          <p className="text-sm text-muted">
            শুধু কর্মকর্তা, অনুমোদনকারী ও নিরীক্ষকের জন্য। দাতারা <a href={`${publicSiteUrl}/login`} className="text-brand underline">ওয়েবসাইটে লগইন</a> করুন।
          </p>
          <p className="text-sm text-muted">কিছুক্ষণ কাজ না করলে নিজে থেকে লগআউট হয়। প্রতিটি লগইন অডিট লগে লেখা থাকে।</p>
        </Card>
      </div>
    </main>
  )
}
