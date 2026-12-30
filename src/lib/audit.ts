import type { AuditEntry } from '@libraries/types'

export const ACTION_LABEL: Record<string, string> = {
  create: 'তৈরি করেছেন', update: 'বদলেছেন', void: 'বাতিল করেছেন', delete: 'সরিয়েছেন', approved: 'অনুমোদন দিয়েছেন', rejected: 'প্রত্যাখ্যান করেছেন',
  download: 'ডাউনলোড করেছেন', login: 'লগইন করেছেন',
}

/** pending_collections no longer exists, but its old entries stay in the log. */
export const TABLE_LABEL: Record<string, string> = {
  incomes: 'আয়', payments: 'পেমেন্ট', pending_collections: 'অমীমাংসিত লগ', requisitions: 'রিকোজিশন', requisition_approvals: 'রিকোজিশনের ভোট', expenses: 'ব্যয়',
  expense_items: 'খরচের বিবরণ', fund_returns: 'ফেরত', expense_categories: 'খরচের খাত', transfers: 'ট্রান্সফার', account_reconciliations: 'ব্যাংক মিল', closed_periods: 'মাস বন্ধ',
  accounts: 'অ্যাকাউন্ট', settings: 'সেটিংস', users: 'ব্যবহারকারী', permissions: 'পারমিশন', role_permissions: 'রোলের পারমিশন', user_permissions: 'ব্যক্তির পারমিশন', approvers: 'অনুমোদনকারী',
  attachments: 'ফাইল', projects: 'প্রকল্প', donation_sources: 'দানের উৎস',
}

/** The checks of v_integrity_check, plus the one for document numbers. */
export const CHECK_LABEL: Record<string, string> = {
  cash_equals_project_money: 'অ্যাকাউন্টের মোট = প্রকল্পের মোট',
  no_account_below_zero: 'কোনো অ্যাকাউন্ট ঋণাত্মক নয়',
  restricted_fund_not_overspent: 'সীমাবদ্ধ তহবিল (যাকাত) বেশি খরচ হয়নি',
  every_successful_payment_has_income: 'প্রতিটি সফল পেমেন্টের আয় আছে',
  refunded_payment_has_no_income: 'ফেরত দেওয়া পেমেন্টের আয় বাতিল আছে',
  closed_months_unchanged: 'বন্ধ মাসের হিসাব বদলায়নি',
  every_income_has_its_donor: 'প্রতিটি আয়ের দাতা বা উৎস আছে',
  no_gap_in_document_numbers: 'দলিল নম্বরে কোনো ফাঁক নেই',
}

function text(value: unknown): string {
  return value === null || value === undefined || value === '' ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value)
}

/** What was written, or for a change only the values that differ. */
export function describe({ old_values: before, new_values: after }: AuditEntry): string {
  if (before && after) {
    return Object.keys(after).filter((key) => text(before[key]) !== text(after[key])).map((key) => `${key}: ${text(before[key])} → ${text(after[key])}`).join(', ')
  }
  return Object.entries(after ?? before ?? {}).filter(([, value]) => value !== null).map(([key, value]) => `${key}: ${text(value)}`).join(', ')
}
