'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function openCashSession(sessionData: {
  tenant_id: string
  collector_id: string
  start_amount: number
}) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('cash_sessions')
    .insert([{
      ...sessionData,
      expected_end_amount: sessionData.start_amount,
      status: 'open'
    }])
    .select()

  if (error) throw new Error(error.message)
  
  revalidatePath('/collector')
  return data[0]
}

export async function closeCashSession(sessionId: string, actualAmount: number) {
  const supabase = await createClient()

  const { data: session } = await supabase
    .from('cash_sessions')
    .select('expected_end_amount')
    .eq('id', sessionId)
    .single()

  const isDiscrepancy = Number(session?.expected_end_amount) !== Number(actualAmount)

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
  return { data: data[0], isDiscrepancy }
}
