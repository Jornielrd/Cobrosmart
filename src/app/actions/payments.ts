'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function registerPayment(paymentData: {
  tenant_id: string
  loan_id: string
  collector_id: string
  amount: number
  payment_type: 'installment' | 'capital_only' | 'interest_only'
}) {
  const supabase = await createClient()

  // 1. Registrar el pago
  const { data: payment, error: pError } = await supabase
    .from('payments')
    .insert([paymentData])
    .select()

  if (pError) throw new Error(pError.message)

  // 2. Actualizar sesión de caja (Pit Stop)
  // Buscamos la sesión abierta del cobrador
  const { data: session } = await supabase
    .from('cash_sessions')
    .select('*')
    .eq('collector_id', paymentData.collector_id)
    .eq('status', 'open')
    .single()

  if (session) {
    await supabase
      .from('cash_sessions')
      .update({ 
        expected_end_amount: Number(session.expected_end_amount) + Number(paymentData.amount) 
      })
      .eq('id', session.id)
  }

  revalidatePath('/collector')
  revalidatePath('/admin/dashboard')
  return payment[0]
}

export async function registerVisit(visitData: {
  tenant_id: string
  client_id: string
  collector_id: string
  reason: string
  latitude?: number
  longitude?: number
}) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('visits')
    .insert([visitData])
    .select()

  if (error) throw new Error(error.message)

  revalidatePath('/collector')
  return data[0]
}
