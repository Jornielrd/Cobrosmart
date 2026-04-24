'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Helper interno para verificar autenticación y obtener tenant_id
async function getAuthenticatedProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) throw new Error('No autorizado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!profile) throw new Error('Perfil no encontrado')

  return { supabase, user, profile }
}

export async function createClientRecord(formData: {
  full_name: string
  phone: string
  address: string
}) {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('clients')
    .insert([{ ...formData, tenant_id: profile.tenant_id }])
    .select()

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin/clients')
  return data[0]
}

export async function getClients() {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function createLoan(loanData: {
  client_id: string
  amount: number
  interest_rate: number
  loan_type: 'fixed' | 'credit'
  periods?: number
  frequency?: 'daily' | 'weekly' | 'biweekly' | 'monthly'
}) {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('loans')
    .insert([{
      ...loanData,
      tenant_id: profile.tenant_id,
      status: 'active'
    }])
    .select()

  if (error) throw new Error(error.message)

  revalidatePath('/admin/loans')
  return data[0]
}

export async function getLoansByTenant() {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('loans')
    .select(`
      *,
      clients (full_name, phone)
    `)
    .eq('tenant_id', profile.tenant_id)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function getLoanById(loanId: string) {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('loans')
    .select(`
      *,
      clients (full_name, phone, address),
      payments (id, amount, payment_type, created_at)
    `)
    .eq('id', loanId)
    .eq('tenant_id', profile.tenant_id)
    .single()

  if (error) throw new Error(error.message)
  return data
}
