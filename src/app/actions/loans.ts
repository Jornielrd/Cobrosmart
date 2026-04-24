'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createClientRecord(formData: {
  full_name: string
  phone: string
  address: string
  tenant_id: string
}) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('clients')
    .insert([formData])
    .select()

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin/clients')
  return data[0]
}

export async function createLoan(loanData: {
  tenant_id: string
  client_id: string
  amount: number
  interest_rate: number
  loan_type: 'fixed' | 'credit'
  periods?: number
}) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('loans')
    .insert([{
      ...loanData,
      status: 'active'
    }])
    .select()

  if (error) throw new Error(error.message)

  revalidatePath('/admin/loans')
  return data[0]
}

export async function getLoansByTenant(tenant_id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('loans')
    .select(`
      *,
      clients (full_name, phone)
    `)
    .eq('tenant_id', tenant_id)

  if (error) throw new Error(error.message)
  return data
}
