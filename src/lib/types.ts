/** Money arrives as text ("1250.50") and stays text: a JavaScript number would be a float. */
export type Money = string

export type ProjectStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
export type ProjectCategory = 'education' | 'service' | 'relief' | 'dawah' | 'general'
export type AccountType = 'bank' | 'bkash' | 'nagad' | 'cash' | 'gateway' | 'other'

export interface SessionUser {
  id: number
  full_name: string | null
  mobile: string
  email: string | null
  show_name: boolean
  role: string
  role_name: string
  is_approver: boolean
  permissions: string[]
}

export interface Data<T> {
  data: T
}
export interface Page<T> extends Data<T[]> {
  meta: { current_page: number; last_page: number; total: number }
}

export interface Options {
  projects: { id: number; title: string }[]
  accounts: { id: number; name: string }[]
  expense_categories: { id: number; name: string }[]
  donor_kinds: DonorKind[]
  donation_sources: SourceChoice[]
}

/** 'person', 'opening', or a type from the API's config file: new ones appear without a change here. */
export interface DonorKind {
  key: string
  label: string
  needs_source: boolean
  proof_required: boolean
}
export interface SourceChoice {
  id: number
  type: string
  name: string
}
/** A giver who is not a user: an organisation, a mosque, an event, an online appeal ... */
export interface DonationSource extends SourceChoice {
  type_label: string
  mobile: string | null
  is_active: boolean
  donations: number
  total_given: Money
}

interface Person {
  full_name: string | null
  mobile: string | null
}

export interface Payment {
  id: number
  created_at: string
  donor: Person & { id: number }
  is_anonymous: boolean
  project_title: string
  account_name: string | null
  trx_id: string | null
  amount: Money
  status: 'pending' | 'success' | 'rejected' | 'failed' | 'refunded'
  is_trx_repeated: boolean
  verified_by: string | null
  completed_at: string | null
  reject_reason: string | null
  income_id: number | null
  receipt_no: string | null
}
export interface PaymentPage extends Page<Payment> {
  waiting: { pending: number; pending_amount: Money }
}

export interface OnlinePayment {
  id: number
  payment_no: string
  created_at: string
  donor: Person & { id: number }
  is_anonymous: boolean
  project_title: string
  gateway_ref: string | null
  trx_id: string | null
  amount: Money
  status: 'pending' | 'success' | 'failed'
  problem: 'unclear' | 'mismatch' | null
  completed_at: string | null
  income_id: number | null
  receipt_no: string | null
}
export interface OnlinePaymentPage extends Page<OnlinePayment> {
  unclear: number
}

export interface Income {
  id: number
  receipt_no: string
  received_on: string
  amount: Money
  overhead_amount: Money
  project: { id: number; title: string }
  account_name: string
  donor: Person & { id: number; type: 'user' | 'source'; kind: string; kind_label: string }
  is_anonymous: boolean
  is_online: boolean
  trx_id: string | null
  note: string | null
  proof_ids: number[]
  created_by: string | null
  is_mine: boolean
  voided_at: string | null
  voided_by: string | null
  void_reason: string | null
}
export interface IncomePage extends Page<Income> {
  total_amount: Money
}

export interface Project {
  id: number
  title: string
  kind: 'project' | 'fund'
  category: ProjectCategory
  status: ProjectStatus
  location: string | null
  summary: string | null
  start_date: string | null
  end_date: string | null
  budget: Money
  overhead_applicable: boolean
  is_restricted: boolean
  is_operating_fund: boolean
  is_public: boolean
  income: Money
  overhead_allocated: Money
  overhead_received: Money
  spent: Money
  available: Money
  cover_file_id: number | null
}
export interface ProjectNews {
  id: number
  title: string
  body: string | null
  published_on: string
}
export interface ProjectDetails extends Project {
  description: string | null
  updates: ProjectNews[]
}

export interface GalleryItem {
  id: number
  kind: 'photo' | 'video'
  youtube_id: string | null
  project_id: number | null
  project_title: string | null
  caption: string | null
  taken_on: string | null
  is_featured: boolean
  is_public: boolean
  sort_order: number
}

export interface Account {
  id: number
  name: string
  type: AccountType
  account_no: string | null
  bank_name: string | null
  account_name: string | null
  branch: string | null
  routing_no: string | null
  swift_code: string | null
  is_public: boolean
  is_active: boolean
  balance: Money
  qr_file_id: number | null
}

export interface CommitteeMember {
  id: number
  full_name: string | null
  mobile: string
  designation: string
  bio: string | null
  term_from: string | null
  term_to: string | null
  sort_order: number
  is_public: boolean
  photo_file_id: number | null
}

export interface UserRow {
  id: number
  full_name: string | null
  mobile: string
  role: string
  role_name: string
  status: 'active' | 'suspended'
  access_until: string | null
  is_claimed: boolean
  donations: number
  total_given: Money
  last_donation_on: string | null
}

export interface Receipt {
  receipt_no: string
  received_on: string
  amount: Money
  amount_in_words: string
  donor_name: string | null
  donor_mobile: string | null
  project_title: string
  method: AccountType
  trx_id: string | null
  check_url: string
  check_code: string
  is_valid: boolean
  voided_on: string | null
}

export type RequisitionStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'closed' | 'cancelled'
export type Decision = 'pending' | 'approved' | 'rejected'

export interface Requisition {
  id: number
  req_no: string
  title: string
  purpose: string
  amount: Money
  needed_by: string | null
  status: RequisitionStatus
  project: { id: number; title: string; is_restricted: boolean; available: Money }
  available_after: Money
  available_at_submit: Money | null
  requested_by: string | null
  is_mine: boolean
  my_vote: Decision | null
  approvals_needed: number
  approvals_received: number
  released: Money
  returned: Money
  remaining: Money
  submitted_at: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
}
export interface RequisitionPage extends Page<Requisition> {
  counts: { submitted: number; submitted_amount: Money; approved: number; approved_remaining: Money; my_votes: number }
}
export interface RequisitionDetails extends Requisition {
  approvals: { approver_id: number; full_name: string | null; decision: Decision; note: string | null; decided_at: string | null }[]
  files: { id: number; mime_type: string }[]
}

export interface Entry {
  id: number
  file_ids: number[]
  created_by: string | null
  is_mine: boolean
  voided_at: string | null
  voided_by: string | null
  void_reason: string | null
}
export type ExpenseStatus = 'released' | 'partial' | 'settled'

export interface Expense extends Entry {
  voucher_no: string
  requisition: { id: number; req_no: string; title: string; status: RequisitionStatus }
  project_title: string
  account_name: string
  amount: Money
  spent_on: string
  released_to: string | null
  reference_no: string | null
  note: string | null
  status: ExpenseStatus
  itemized: Money
  returned: Money
  unexplained: Money
}
export interface ExpensePage extends Page<Expense> {
  totals: Record<ExpenseStatus, { count: number; unexplained: Money }>
}
export interface ExpenseItem extends Entry {
  category: string
  description: string
  vendor: string | null
  item_date: string
  amount: Money
  receipt_no: string | null
}
export interface FundReturn extends Entry {
  account_name: string
  amount: Money
  returned_on: string
  note: string | null
}
export interface ExpenseDetails extends Expense {
  items: ExpenseItem[]
  returns: FundReturn[]
}

export interface Approver {
  user_id: number
  full_name: string | null
  role_name: string
  is_active: boolean
  added_at: string
  waiting?: number
}

export type LedgerKind = 'income' | 'expense' | 'return' | 'transfer'

export interface LedgerLine {
  entry_date: string
  kind: LedgerKind
  source_id: number
  doc_no: string
  account_name: string
  project_title: string | null
  description: string | null
  amount: Money
  balance: Money
  is_reversal: boolean
  void_reason: string | null
  entered_by: string | null
}
export interface DateRange {
  from: string
  to: string
}
export interface LedgerPage extends Page<LedgerLine> {
  totals: { opening: Money; in: Money; out: Money; closing: Money }
  range: DateRange
}

export interface Transfer extends Entry {
  transfer_no: string
  transferred_on: string
  from: string
  to: string
  amount: Money
  reference_no: string | null
  note: string | null
}

export interface AuditEntry {
  id: number
  user_name: string | null
  action: string
  table_name: string
  row_id: number | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip: string | null
  created_at: string
}
export interface AuditPageData extends Page<AuditEntry> {
  checks: { name: string; ok: boolean }[]
  people: { id: number; full_name: string | null }[]
}

export interface Trail {
  requisition?: RequisitionDetails
  expenses?: ExpenseDetails[]
  income?: Income
  transfer?: Transfer
  files: { id: number; entity_type: string; uploaded_at: string; is_intact: boolean }[]
  log: AuditEntry[]
}

export interface MatchedAccount {
  id: number
  name: string
  book_balance: Money
  statement_balance: Money | null
  difference: Money | null
  note: string | null
  matched_by: string | null
  file_id: number | null
  is_matched: boolean
}
export interface ClosedMonth {
  id: number
  period_start: string
  period_end: string
  total_in: Money
  total_out: Money
  closing_balance: Money
  ledger_hash: string
  closed_by_name: string | null
  closed_at: string
  is_unchanged: 0 | 1
}
export interface Closing {
  next_month: string | null
  status: {
    month: string
    period_end: string
    accounts: MatchedAccount[]
    checks: Record<'has_ended' | 'is_next' | 'all_matched' | 'matched_by_other', boolean>
    is_closed: boolean
  } | null
  closed: ClosedMonth[]
}

export interface Report {
  name: string
  title: string
  columns: { key: string; label: string; type: 'text' | 'money' | 'count' | 'month' }[]
  rows: Record<string, string | number | null>[]
  range: DateRange
  ledger_hash: string | null
}

export interface Dashboard {
  collected: Money
  spent: Money
  position: { cash_in_accounts: Money; reserved_restricted: Money; free_cash: Money; deficit_total: Money }
  accounts: { id: number; name: string; balance: Money }[]
  operating: { overhead_received: Money; income: Money; spent: Money; available: Money } | null
  projects: Pick<Project, 'id' | 'title' | 'status' | 'budget' | 'income' | 'spent' | 'available'>[]
  waiting: { payments: number; requisitions: number; unexplained: number }
  recent: LedgerLine[]
}

export interface Roles {
  roles: { id: number; code: string; name: string; is_locked: boolean; users_count: number; permissions: string[] }[]
  permissions: { code: string; description: string }[]
}
export interface PersonalPermission {
  user_id: number
  full_name: string | null
  role_name: string
  permission: string
  description: string
  effect: 'allow' | 'deny'
  granted_by: string | null
  granted_at: string
}
