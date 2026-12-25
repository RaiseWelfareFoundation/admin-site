import type { AccountType, Money, ProjectCategory, ProjectStatus, SourceType } from './types'

const DIGITS = '০১২৩৪৫৬৭৮৯'
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']

export function bn(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => DIGITS[Number(digit)])
}

/** "310000.00" -> "৳৩,১০,০০০". Works on the text itself, so no amount is ever rounded. */
export function money(amount: Money): string {
  const [whole, paisa = ''] = amount.replace('-', '').split('.')
  const grouped = whole.replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')
  const sign = amount.startsWith('-') ? '−' : ''
  return bn(`${sign}৳${grouped}${/[1-9]/.test(paisa) ? `.${paisa}` : ''}`)
}

export function date(value: string): string {
  const [year, month, day] = value.split('-')
  return `${bn(day)} ${MONTHS[Number(month) - 1]} ${bn(year)}`
}

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: 'আসন্ন',
  ongoing: 'চলমান',
  completed: 'সম্পন্ন',
  cancelled: 'বাতিল',
}

export const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  education: 'শিক্ষা',
  service: 'সেবা',
  relief: 'ত্রাণ',
  dawah: 'দাওয়াহ',
  general: 'সাধারণ',
}

export const METHOD_LABEL: Record<AccountType, string> = {
  bank: 'ব্যাংক',
  bkash: 'বিকাশ',
  nagad: 'নগদ',
  cash: 'হাতে হাতে',
  gateway: 'অনলাইন',
  other: 'অন্যান্য',
}

export const SOURCE_LABEL: Record<SourceType, string> = {
  individual: 'ব্যক্তি',
  mosque: 'মসজিদ',
  event: 'অনুষ্ঠান',
  online: 'ওয়েবসাইট',
  opening: 'প্রারম্ভিক জের',
  other: 'অন্যান্য',
}

/** Today by the clock of this computer, as the API expects it: 2026-12-25 */
export function today(): string {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}
