import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ToastContainer } from 'react-toastify'
import { AdminLayout } from './components/AdminLayout'
import { ErrorNotice } from './components/ui'
import { AccountsPage } from './pages/AccountsPage'
import { ApproversPage } from './pages/ApproversPage'
import { CommitteePage } from './pages/CommitteePage'
import { DonorsPage } from './pages/DonorsPage'
import { ExpensePage } from './pages/ExpensePage'
import { ExpensesPage } from './pages/ExpensesPage'
import { GalleryPage } from './pages/GalleryPage'
import { HomePage } from './pages/HomePage'
import { IncomesPage } from './pages/IncomesPage'
import { LoginPage } from './pages/LoginPage'
import { OnlinePaymentsPage } from './pages/OnlinePaymentsPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { PendingPage } from './pages/PendingPage'
import { ProjectPage } from './pages/ProjectPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ReceiptPage } from './pages/ReceiptPage'
import { RequisitionPage } from './pages/RequisitionPage'
import { RequisitionsPage } from './pages/RequisitionsPage'
import { AuditPage } from './pages/AuditPage'
import { ClosingPage } from './pages/ClosingPage'
import { LedgerPage } from './pages/LedgerPage'
import { ReportsPage } from './pages/ReportsPage'
import { RolesPage } from './pages/RolesPage'
import { TrailPage } from './pages/TrailPage'
import { TransfersPage } from './pages/TransfersPage'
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
        <Route path="online-payments" element={only('payment.verify', <OnlinePaymentsPage />)} />
        <Route path="incomes" element={only('income.view', <IncomesPage mayEnter={may('income.create')} mayVoid={may('income.void')} />)} />
        <Route path="incomes/:id/receipt" element={only('income.view', <ReceiptPage />)} />
        <Route path="pending" element={only('pending.manage', <PendingPage mayDeposit={may('income.create') && may('income.view')} />)} />
        <Route path="requisitions" element={<RequisitionsPage user={user} />} />
        <Route path="requisitions/:id" element={<RequisitionPage user={user} />} />
        <Route path="expenses" element={only('expense.view', <ExpensesPage mayRelease={may('expense.create')} />)} />
        <Route path="expenses/:id" element={only('expense.view', <ExpensePage mayExplain={may('expense.itemize')} mayVoid={may('expense.void')} mayAddCategory={may('settings.manage')} />)} />
        <Route path="approvers" element={only('approver.manage', <ApproversPage />)} />
        <Route path="accounts" element={only('account.manage', <AccountsPage />)} />
        <Route path="donors" element={only('user.manage', <DonorsPage user={user} />)} />
        <Route path="transfers" element={only('account.manage', <TransfersPage maySeeTrail={may('ledger.view')} />)} />
        <Route path="ledger" element={only('ledger.view', <LedgerPage />)} />
        <Route path="trail/:number" element={only('ledger.view', <TrailPage />)} />
        <Route path="closing" element={<ClosingPage mayMatch={may('reconcile.manage')} mayClose={may('period.close')} mayDownload={may('audit.view')} />} />
        <Route path="reports" element={only('report.view', <ReportsPage />)} />
        <Route path="audit" element={only('audit.view', <AuditPage />)} />
        <Route path="roles" element={only('role.manage', <RolesPage />)} />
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
    <>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route path="*" element={user ? <SignedIn user={user} /> : <Navigate to="/login" replace />} />
      </Routes>
      <ToastContainer aria-label="বার্তা" className="print:hidden" toastClassName="font-sans! text-base! text-ink!" />
    </>
  )
}
