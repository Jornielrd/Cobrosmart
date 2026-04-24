import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// La página raíz redirige según si hay sesión activa o no
export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Si hay usuario, determinar a dónde mandarlo según su rol
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'admin') {
    redirect('/admin/dashboard')
  }

  redirect('/collector')
}
