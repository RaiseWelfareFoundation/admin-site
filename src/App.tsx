import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AdminLayout } from './components/AdminLayout'
import { ErrorNotice } from './components/ui'
import { AccountsPage } from './pages/AccountsPage'
import { CommitteePage } from './pages/CommitteePage'
import { DonorsPage } from './pages/DonorsPage'
import { GalleryPage } from './pages/GalleryPage'
import { HomePage } from './pages/HomePage'
import { IncomesPage } from './pages/IncomesPage'
import { LoginPage } from './pages/LoginPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { PendingPage } from './pages/PendingPage'
import { ProjectPage } from './pages/ProjectPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ReceiptPage } from './pages/ReceiptPage'
import type { SessionUser } from './lib/types'
import { useSession } from './session/context'

function SignedIn({ user }: { user: SessionUser }) {
  const may = (permission: string) => user.permissions.includes(permission)
  const only = (permission: string, page: ReactNode) => (may(permission) ? page : <ErrorNotice>এই পাতা দেখার অনুমতি আপনার নেই।</ErrorNotice>)

  return (
    <Routes>
      <Route element={<AdminLayout user={user} />}>
        <Route index element={<HomePage user={user} />} />
        <Route path="projects" element={only('project.view', <ProjectsPage mayEdit={may('project.manage')} />)} />
        <Route path="projects/:id" element={only('project.view', <ProjectPage mayEdit={may('project.manage')} />)} />
        <Route path="gallery" element={only('gallery.manage', <GalleryPage />)} />
        <Route path="payments" element={only('payment.verify', <PaymentsPage />)} />
        <Route path="incomes" element={only('income.view', <IncomesPage mayEnter={may('income.create')} mayVoid={may('income.void')} />)} />
        <Route path="incomes/:id/receipt" element={only('income.view', <ReceiptPage />)} />
        <Route path="pending" element={only('pending.manage', <PendingPage mayDeposit={may('income.create') && may('income.view')} />)} />
        <Route path="accounts" element={only('account.manage', <AccountsPage />)} />
        <Route path="donors" element={only('user.manage', <DonorsPage maySeeIncome={may('income.view')} />)} />
        <Route path="committee" element={only('committee.manage', <CommitteePage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  const { user } = useSession()
  if (user === undefined) return <p role="status" className="p-8 text-muted">লোড হচ্ছে…</p>
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={user ? <SignedIn user={user} /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
