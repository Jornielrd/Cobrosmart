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

export async function openCashSession(startAmount: number) {
  const { supabase, user, profile } = await getAuthenticatedProfile()

  // Verificar que no haya una sesión abierta
  const { data: existingSession, error: checkError } = await supabase
    .from('cash_sessions')
    .select('id')
    .eq('collector_id', user.id)
    .eq('status', 'open')
    .maybeSingle()

  if (checkError) {
    throw new Error('Error al verificar sesión: ' + checkError.message)
  }

  if (existingSession) {
    throw new Error('Ya tienes una sesión de caja abierta. Ciérrala primero.')
  }

  const { data, error } = await supabase
    .from('cash_sessions')
    .insert([{
      tenant_id: profile.tenant_id,
      collector_id: user.id,
      start_amount: startAmount,
      expected_end_amount: startAmount,
      status: 'open'
    }])
    .select()

  if (error) throw new Error(error.message)
  
  revalidatePath('/collector')
  return data[0]
}

export async function closeCashSession(sessionId: string, actualAmount: number) {
  const { supabase, profile } = await getAuthenticatedProfile()

  // Verificar que la sesión pertenece al tenant
  const { data: session, error: findError } = await supabase
    .from('cash_sessions')
    .select('expected_end_amount, tenant_id')
    .eq('id', sessionId)
    .eq('tenant_id', profile.tenant_id)
    .maybeSingle()

  if (findError) throw new Error(findError.message)

  if (!session) throw new Error('Sesión no encontrada')

  const expectedAmount = Number(session.expected_end_amount)
  const difference = Number(actualAmount) - expectedAmount
  const isDiscrepancy = Math.abs(difference) > 0.01 // Tolerancia de centavos

  const { data, error } = await supabase
    .from('cash_sessions')
    .update({
      actual_end_amount: actualAmount,
      status: 'closed',
      closed_at: new Date().toISOString()
    })
    .eq('id', sessionId)
    .select()

  if (error) throw new Error(error.message)

  revalidatePath('/admin/dashboard')
  revalidatePath('/collector')
  return { 
    data: data[0], 
    isDiscrepancy, 
    difference,
    expectedAmount,
    actualAmount
  }
}

export async function getOpenCashSession() {
  const { supabase, user } = await getAuthenticatedProfile()

  const { data } = await supabase
    .from('cash_sessions')
    .select('*')
    .eq('collector_id', user.id)
    .eq('status', 'open')
    .maybeSingle()

  return data
}

export async function getCashSessionsByDate(date?: string) {
  const { supabase, profile } = await getAuthenticatedProfile()

  const targetDate = date || new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('cash_sessions')
    .select('*, profiles!collector_id(full_name)')
    .eq('tenant_id', profile.tenant_id)
    .gte('created_at', `${targetDate}T00:00:00`)
    .lte('created_at', `${targetDate}T23:59:59`)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}
