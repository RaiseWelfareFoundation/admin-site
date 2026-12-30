import type { AccountType, ExpenseStatus, Income, LedgerKind, Money, ProjectCategory, ProjectStatus, RequisitionStatus } from '@libraries/types'

const DIGITS = '০১২৩৪৫৬৭৮৯'
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']

export function bn(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => DIGITS[Number(digit)])
}

/** Who gave it; the website is named because its money comes by the payment gateway. */
export function donorKind({ donor, is_online }: Pick<Income, 'donor' | 'is_online'>): string {
  return is_online ? `${donor.kind_label} · ওয়েবসাইট` : donor.kind_label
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

/** Today by the clock of this computer, as the API expects it: 2026-12-25 */
export function today(): string {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}

type Tone = 'good' | 'wait' | 'bad' | 'plain'

export const REQUISITION_STATUS: Record<RequisitionStatus, { label: string; tone: Tone }> = {
  draft: { label: 'খসড়া', tone: 'plain' },
  submitted: { label: 'অনুমোদনের অপেক্ষায়', tone: 'wait' },
  approved: { label: 'অনুমোদিত', tone: 'good' },
  rejected: { label: 'প্রত্যাখ্যাত', tone: 'bad' },
  closed: { label: 'বন্ধ', tone: 'plain' },
  cancelled: { label: 'বাতিল', tone: 'bad' },
}

export const EXPENSE_STATUS: Record<ExpenseStatus, { label: string; tone: Tone }> = {
  released: { label: 'বিবরণ বাকি', tone: 'bad' },
  partial: { label: 'আংশিক বিবরণ', tone: 'wait' },
  settled: { label: 'সম্পন্ন', tone: 'good' },
}

/** "2026-12-25 14:30:00" or ISO text: the day only. */
export function day(moment: string): string {
  return date(moment.slice(0, 10))
}

export function isZero(value: Money): boolean {
  return /^-?0+(\.0+)?$/.test(value)
}

/** "2026-11" or "2026-11-30": the month only. */
export function month(value: string): string {
  const [year, number] = value.split('-')
  return `${MONTHS[Number(number) - 1]} ${bn(year)}`
}

/** "2026-12-25 14:30:00": day and time, as the server wrote it. */
export function moment(value: string): string {
  return `${day(value)}, ${bn(value.slice(11, 16))}`
}

export const KIND_LABEL: Record<LedgerKind, string> = { income: 'আয়', expense: 'ব্যয়', return: 'ফেরত', transfer: 'ট্রান্সফার' }
