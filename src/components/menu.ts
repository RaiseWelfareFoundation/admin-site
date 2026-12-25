import type { SessionUser } from '../lib/types'

interface MenuItem {
  to: string
  label: string
  /** Any one of these is enough. */
  permissions: string[]
}

/** Hiding a page is only tidy: the API checks the permission again on every request. */
const MENU: MenuItem[] = [
  { to: '/', label: 'ড্যাশবোর্ড', permissions: ['report.view'] },
  { to: '/projects', label: 'প্রকল্প ও তহবিল', permissions: ['project.view'] },
  { to: '/payments', label: 'দান যাচাই', permissions: ['payment.verify'] },
  { to: '/online-payments', label: 'অনলাইন পেমেন্ট', permissions: ['payment.verify'] },
  { to: '/incomes', label: 'আয়', permissions: ['income.view'] },
  { to: '/pending', label: 'অমীমাংসিত কালেকশন', permissions: ['pending.manage'] },
  { to: '/requisitions', label: 'রিকোজিশন', permissions: ['requisition.view', 'requisition.create'] },
  { to: '/expenses', label: 'ব্যয়', permissions: ['expense.view'] },
  { to: '/accounts', label: 'অ্যাকাউন্ট', permissions: ['account.manage'] },
  { to: '/transfers', label: 'ট্রান্সফার', permissions: ['account.manage'] },
  { to: '/ledger', label: 'খতিয়ান', permissions: ['ledger.view'] },
  { to: '/closing', label: 'ব্যাংক মিল ও মাস বন্ধ', permissions: ['ledger.view', 'reconcile.manage', 'period.close'] },
  { to: '/reports', label: 'রিপোর্ট', permissions: ['report.view'] },
  { to: '/audit', label: 'অডিট লগ', permissions: ['audit.view'] },
  { to: '/donors', label: 'সদস্য ও দাতা', permissions: ['user.manage'] },
  { to: '/approvers', label: 'অনুমোদনকারী', permissions: ['approver.manage'] },
  { to: '/roles', label: 'রোল ও পারমিশন', permissions: ['role.manage'] },
  { to: '/committee', label: 'পরিচালনা কমিটি', permissions: ['committee.manage'] },
  { to: '/gallery', label: 'গ্যালারি', permissions: ['gallery.manage'] },
]

/** An approver without requisition.view still opens the requisitions that name them. */
export function menuFor(user: SessionUser): MenuItem[] {
  return MENU.filter(({ to, permissions }) =>
    permissions.some((permission) => user.permissions.includes(permission)) || (to === '/requisitions' && user.is_approver),
  )
}
