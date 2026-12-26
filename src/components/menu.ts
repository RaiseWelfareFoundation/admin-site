import type { SessionUser } from '@libraries/types'

interface MenuItem {
  to: string
  label: string
  /** Any one of these is enough. */
  permissions: string[]
}

export interface MenuGroup {
  label: string
  items: MenuItem[]
}

/** Hiding a page is only tidy: the API checks the permission again on every request. */
const MENU: MenuGroup[] = [
  {
    label: 'ড্যাশবোর্ড',
    items: [
      { to: '/', label: 'ড্যাশবোর্ড', permissions: ['report.view'] },
    ],
  },
  {
    label: 'প্রকল্প',
    items: [
      { to: '/projects', label: 'প্রকল্প', permissions: ['project.view'] },
      { to: '/gallery', label: 'গ্যালারি', permissions: ['gallery.manage'] },
    ],
  },
  {
    label: 'আয় ও ব্যয়',
    items: [
      { to: '/payments', label: 'দান যাচাই', permissions: ['payment.verify'] },
      { to: '/online-payments', label: 'অনলাইন পেমেন্ট', permissions: ['payment.verify'] },
      { to: '/incomes', label: 'আয়', permissions: ['income.view'] },
      { to: '/pending', label: 'অমীমাংসিত কালেকশন', permissions: ['pending.manage'] },
      { to: '/requisitions', label: 'রিকোজিশন', permissions: ['requisition.view', 'requisition.create'] },
      { to: '/expenses', label: 'ব্যয়', permissions: ['expense.view'] },
    ],
  },
  {
    label: 'ব্যাংক ও হিসাব',
    items: [
      { to: '/accounts', label: 'অ্যাকাউন্ট', permissions: ['account.manage'] },
      { to: '/transfers', label: 'ট্রান্সফার', permissions: ['account.manage'] },
      { to: '/ledger', label: 'খতিয়ান', permissions: ['ledger.view'] },
      { to: '/closing', label: 'ব্যাংক মিল ও মাস বন্ধ', permissions: ['ledger.view', 'reconcile.manage', 'period.close'] },
    ],
  },
  {
    label: 'রিপোর্ট ও অডিট',
    items: [
      { to: '/reports', label: 'রিপোর্ট', permissions: ['report.view'] },
      { to: '/audit', label: 'অডিট লগ', permissions: ['audit.view'] },
    ],
  },
  {
    label: 'সেটিংস',
    items: [
      { to: '/committee', label: 'পরিচালনা কমিটি', permissions: ['committee.manage'] },
      { to: '/donors', label: 'সদস্য ও দাতা', permissions: ['user.manage'] },
      { to: '/approvers', label: 'অনুমোদনকারী', permissions: ['approver.manage'] },
      { to: '/roles', label: 'রোল ও পারমিশন', permissions: ['role.manage'] },
    ],
  },
]

/** An approver without requisition.view still opens the requisitions that name them. */
function maySee(user: SessionUser, { to, permissions }: MenuItem): boolean {
  return permissions.some((permission) => user.permissions.includes(permission)) || (to === '/requisitions' && user.is_approver)
}

/** Only what this person may open, without empty groups. */
export function menuGroupsFor(user: SessionUser): MenuGroup[] {
  return MENU.map(({ label, items }) => ({ label, items: items.filter((item) => maySee(user, item)) })).filter(({ items }) => items.length > 0)
}

export function menuFor(user: SessionUser): MenuItem[] {
  return menuGroupsFor(user).flatMap(({ items }) => items)
}
