import { describe, it, expect } from 'vitest'
import type {
  UserRole,
  LoanStatus,
  InterestMethod,
  PaymentFrequency,
  Tenant,
  Profile,
  Loan,
} from '@/types/database'

describe('Database Types', () => {
  it('UserRole incluye los tres roles', () => {
    const roles: UserRole[] = ['super_admin', 'admin', 'cobrador']
    expect(roles).toHaveLength(3)
  })

  it('LoanStatus incluye los cuatro estados', () => {
    const statuses: LoanStatus[] = ['active', 'paid', 'refinanced', 'judicial']
    expect(statuses).toHaveLength(4)
  })

  it('InterestMethod incluye los tres métodos', () => {
    const methods: InterestMethod[] = ['flat', 'simple_balance', 'french']
    expect(methods).toHaveLength(3)
  })

  it('PaymentFrequency incluye las cinco frecuencias', () => {
    const frequencies: PaymentFrequency[] = ['daily', 'weekly', 'biweekly', 'monthly', 'custom']
    expect(frequencies).toHaveLength(5)
  })

  it('Tenant tiene la estructura esperada', () => {
    const tenant: Tenant = {
      id: 'test-uuid',
      business_name: 'Prestamista Juan',
      late_fee_rate: 0.05,
      currency: 'DOP',
      created_at: '2026-04-28T00:00:00Z',
    }
    expect(tenant.business_name).toBe('Prestamista Juan')
    expect(tenant.currency).toBe('DOP')
  })

  it('Profile tiene la estructura esperada', () => {
    const profile: Profile = {
      id: 'user-uuid',
      tenant_id: 'tenant-uuid',
      role: 'admin',
      full_name: 'Juan Admin',
      phone: '809-555-0001',
      pin_hash: null,
      created_at: '2026-04-28T00:00:00Z',
    }
    expect(profile.role).toBe('admin')
    expect(profile.pin_hash).toBeNull()
  })

  it('Loan soporta refinanciación', () => {
    const loan: Loan = {
      id: 'loan-uuid',
      client_id: 'client-uuid',
      tenant_id: 'tenant-uuid',
      principal: 50000,
      interest_rate: 0.05,
      interest_method: 'flat',
      payment_frequency: 'weekly',
      custom_frequency_days: null,
      installments: 12,
      start_date: '2026-05-01',
      status: 'refinanced',
      original_loan_id: 'original-loan-uuid',
      late_fee_rate: 0.02,
      created_by: 'admin-uuid',
      created_at: '2026-04-28T00:00:00Z',
    }
    expect(loan.original_loan_id).toBe('original-loan-uuid')
    expect(loan.status).toBe('refinanced')
  })
})
