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

export async function registerPayment(paymentData: {
  loan_id: string
  amount: number
  payment_type: 'installment' | 'capital_only' | 'interest_only'
}) {
  const { supabase, user, profile } = await getAuthenticatedProfile()

  // 1. Registrar el pago
  const { data: payment, error: pError } = await supabase
    .from('payments')
    .insert([{
      ...paymentData,
      tenant_id: profile.tenant_id,
      collector_id: user.id,
    }])
    .select()

  if (pError) throw new Error(pError.message)

  // 2. Actualizar sesión de caja (Pit Stop)
  const { data: session } = await supabase
    .from('cash_sessions')
    .select('id, expected_end_amount')
    .eq('collector_id', user.id)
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
  client_id: string
  reason: string
  latitude?: number
  longitude?: number
}) {
  const { supabase, user, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('visits')
    .insert([{
      ...visitData,
      tenant_id: profile.tenant_id,
      collector_id: user.id,
    }])
    .select()

  if (error) throw new Error(error.message)

  revalidatePath('/collector')
  return data[0]
}

export async function getPaymentsByLoan(loanId: string) {
  const { supabase, profile } = await getAuthenticatedProfile()

  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('loan_id', loanId)
    .eq('tenant_id', profile.tenant_id)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function getTodayCollections() {
  const { supabase, user, profile } = await getAuthenticatedProfile()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { data, error } = await supabase
    .from('payments')
    .select('*, loans(client_id, clients(full_name, phone))')
    .eq('tenant_id', profile.tenant_id)
    .eq('collector_id', user.id)
    .gte('created_at', today.toISOString())

  if (error) throw new Error(error.message)
  return data
}

// Generar enlace de WhatsApp para recibo
export function generateWhatsAppReceipt(params: {
  phone: string
  clientName: string
  amount: number
  loanBalance: number
  date: string
}) {
  const message = encodeURIComponent(
    `📋 *RECIBO DE PAGO - CobroSmart*\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `👤 Cliente: ${params.clientName}\n` +
    `💰 Monto Pagado: RD$${params.amount.toLocaleString()}\n` +
    `📊 Balance Restante: RD$${params.loanBalance.toLocaleString()}\n` +
    `📅 Fecha: ${params.date}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `✅ Pago registrado exitosamente.`
  )

  // Eliminar caracteres no numéricos del teléfono
  const cleanPhone = params.phone.replace(/\D/g, '')
  return `https://wa.me/${cleanPhone}?text=${message}`
}
