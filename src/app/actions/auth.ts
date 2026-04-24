'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

// Tipo del estado que retorna login, compatible con useActionState
export type LoginState = { error: string } | null

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  // Obtener perfil para saber a dónde redirigir
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'No se pudo obtener el usuario.' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'admin') {
    redirect('/admin/dashboard')
  } else {
    redirect('/collector')
  }
}

export async function signUp(formData: {
  email: string
  password: string
  full_name: string
  role: 'admin' | 'collector'
  tenant_id?: string
  tenant_name?: string
}) {
  const supabase = await createClient()

  // 1. Crear usuario en auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
  })

  if (authError) return { error: authError.message }
  if (!authData.user) return { error: 'No se pudo crear el usuario.' }

  let tenantId = formData.tenant_id

  // 2. Si es admin, crear un nuevo tenant
  if (formData.role === 'admin' && formData.tenant_name) {
    const { data: tenant, error: tError } = await supabase
      .from('tenants')
      .insert([{ name: formData.tenant_name }])
      .select()

    if (tError) return { error: tError.message }
    tenantId = tenant[0].id
  }

  // 3. Crear perfil
  const { error: profileError } = await supabase
    .from('profiles')
    .insert([{
      id: authData.user.id,
      tenant_id: tenantId,
      full_name: formData.full_name,
      role: formData.role,
    }])

  if (profileError) return { error: profileError.message }

  return { success: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

// Helper para obtener el perfil del usuario actual
export async function getCurrentProfile() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, tenants(name)')
    .eq('id', user.id)
    .single()

  return profile
}
