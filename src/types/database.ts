export type UserRole = 'super_admin' | 'admin' | 'cobrador'

export type LoanStatus = 'active' | 'paid' | 'refinanced' | 'judicial'

export type InterestMethod = 'flat' | 'simple_balance' | 'french'

export type PaymentFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'custom'

export type ScheduleStatus = 'pending' | 'partial' | 'paid'

export type CashSessionStatus = 'open' | 'closed'

export type CashTransactionType = 'inflow' | 'outflow' | 'transfer_in' | 'transfer_out'

export interface Tenant {
  id: string
  business_name: string
  late_fee_rate: number
  currency: string
  created_at: string
}

export interface Profile {
  id: string
  tenant_id: string | null
  role: UserRole
  full_name: string
  phone: string | null
  pin_hash: string | null
  created_at: string
}

export interface Client {
  id: string
  tenant_id: string
  full_name: string
  phone: string | null
  address: string | null
  cedula: string | null
  collector_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Loan {
  id: string
  client_id: string
  tenant_id: string
  principal: number
  interest_rate: number
  interest_method: InterestMethod
  payment_frequency: PaymentFrequency
  custom_frequency_days: number | null
  installments: number
  start_date: string
  status: LoanStatus
  original_loan_id: string | null
  late_fee_rate: number | null
  created_by: string
  created_at: string
}

export interface PaymentSchedule {
  id: string
  loan_id: string
  installment_number: number
  due_date: string
  capital_due: number
  interest_due: number
  status: ScheduleStatus
  created_at: string
}

export interface Payment {
  id: string
  loan_id: string
  tenant_id: string
  amount: number
  capital_paid: number
  interest_paid: number
  mora_paid: number
  payment_date: string
  collected_by: string
  cash_session_id: string | null
  comprobante_token: string | null
  created_at: string
}

export interface CashSession {
  id: string
  collector_id: string
  tenant_id: string
  opened_at: string
  closed_at: string | null
  expected_total: number | null
  actual_total: number | null
  difference: number | null
  status: CashSessionStatus
}

export interface CashTransaction {
  id: string
  cash_session_id: string
  type: CashTransactionType
  amount: number
  description: string | null
  related_loan_id: string | null
  created_at: string
}

export interface Guarantee {
  id: string
  loan_id: string
  description: string | null
  photos: string[]
}

export interface AuditLog {
  id: string
  tenant_id: string
  user_id: string
  action: string
  table_name: string
  record_id: string
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  ip_address: string | null
  created_at: string
}
