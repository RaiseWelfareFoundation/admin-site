export interface MenuItem {
  to: string
  label: string
  permission: string
}

/** Hiding a page is only tidy: the API checks the permission again on every request. */
export const MENU: MenuItem[] = [
  { to: '/projects', label: 'প্রকল্প ও তহবিল', permission: 'project.view' },
  { to: '/gallery', label: 'গ্যালারি', permission: 'gallery.manage' },
  { to: '/payments', label: 'দান যাচাই', permission: 'payment.verify' },
  { to: '/incomes', label: 'আয়', permission: 'income.view' },
  { to: '/pending', label: 'অমীমাংসিত কালেকশন', permission: 'pending.manage' },
  { to: '/accounts', label: 'অ্যাকাউন্ট', permission: 'account.manage' },
  { to: '/donors', label: 'সদস্য ও দাতা', permission: 'user.manage' },
  { to: '/committee', label: 'পরিচালনা কমিটি', permission: 'committee.manage' },
]
