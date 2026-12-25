import type { SessionUser } from '../lib/types'

interface MenuItem {
  to: string
  label: string
  permission: string
}

/** Hiding a page is only tidy: the API checks the permission again on every request. */
const MENU: MenuItem[] = [
  { to: '/projects', label: 'প্রকল্প ও তহবিল', permission: 'project.view' },
  { to: '/gallery', label: 'গ্যালারি', permission: 'gallery.manage' },
  { to: '/payments', label: 'দান যাচাই', permission: 'payment.verify' },
  { to: '/incomes', label: 'আয়', permission: 'income.view' },
  { to: '/pending', label: 'অমীমাংসিত কালেকশন', permission: 'pending.manage' },
  { to: '/requisitions', label: 'রিকোজিশন', permission: 'requisition.view' },
  { to: '/expenses', label: 'ব্যয়', permission: 'expense.view' },
  { to: '/accounts', label: 'অ্যাকাউন্ট', permission: 'account.manage' },
  { to: '/donors', label: 'সদস্য ও দাতা', permission: 'user.manage' },
  { to: '/approvers', label: 'অনুমোদনকারী', permission: 'approver.manage' },
  { to: '/committee', label: 'পরিচালনা কমিটি', permission: 'committee.manage' },
]

/** An approver without requisition.view still opens the requisitions that name them. */
export function menuFor(user: SessionUser): MenuItem[] {
  return MENU.filter(({ to, permission }) =>
    user.permissions.includes(permission) || (to === '/requisitions' && (user.is_approver || user.permissions.includes('requisition.create'))),
  )
}
