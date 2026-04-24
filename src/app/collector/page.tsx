import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MapPin, Phone, CheckCircle2, XCircle } from 'lucide-react'

// Tipo explícito para evitar el error de Supabase que infiere clients como array
interface LoanWithClient {
  id: string
  amount: number
  clients: {
    full_name: string
    address: string | null
    phone: string | null
  } | null
}

export default async function CollectorDashboard() {
  const supabase = await createClient()

  // 1. Obtener usuario y sesión actual (Pit Stop)
  const { data: { user } } = await supabase.auth.getUser()

  const { data: session } = await supabase
    .from('cash_sessions')
    .select('id, expected_end_amount')
    .eq('collector_id', user?.id)
    .eq('status', 'open')
    .maybeSingle() // maybeSingle no lanza error si no hay resultado

  // 2. Obtener perfil y préstamos activos del tenant
  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user?.id)
    .single()

  // Usamos cast explícito para que TypeScript acepte la relación correctamente
  const { data: activeLoans } = await supabase
    .from('loans')
    .select(`
      id,
      amount,
      clients!inner (full_name, address, phone)
    `)
    .eq('tenant_id', profile?.tenant_id)
    .eq('status', 'active') as { data: LoanWithClient[] | null }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-6">
        <div className="h-20 w-20 bg-destructive/20 rounded-full flex items-center justify-center mb-4 border border-destructive/30">
          <XCircle className="h-10 w-10 text-destructive" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Caja Cerrada</h2>
          <p className="text-muted-foreground">Abre tu sesión de caja para empezar a cobrar tu ruta.</p>
        </div>
        <form action={async () => {
          'use server'
          const { openCashSession } = await import('@/app/actions/cash')
          await openCashSession(0)
        }} className="w-full">
          <Button type="submit" className="w-full text-lg h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
            Abrir Sesión de Caja
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Session Header — Bolsa Actual */}
      <div className="glass rounded-xl p-4 flex items-center justify-between border-primary/20 bg-primary/5">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Bolsa Actual</p>
          <p className="text-2xl font-bold text-primary">
            RD${Number(session.expected_end_amount).toLocaleString('es-DO')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-emerald-500 font-medium">En Ruta</span>
        </div>
      </div>

      <div>
        <h2 className="font-bold text-xl mb-4">Ruta de Hoy</h2>

        <div className="space-y-4">
          {activeLoans?.map((loan) => (
            <Card key={loan.id} className="overflow-hidden bg-card/40 border-white/5 backdrop-blur-sm">
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{loan.clients?.full_name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin size={14} /> {loan.clients?.address || 'Sin dirección'}
                    </p>
                    <p className="text-sm font-semibold text-primary mt-1">
                      Capital: RD${Number(loan.amount).toLocaleString('es-DO')}
                    </p>
                  </div>
                  <a
                    href={`tel:${loan.clients?.phone}`}
                    className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary hover:bg-secondary/80 transition-colors"
                  >
                    <Phone size={18} />
                  </a>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 flex gap-3">
                  <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white border-none font-semibold">
                    <CheckCircle2 size={18} className="mr-2" />
                    Pago
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1 bg-red-950 text-red-400 hover:bg-red-900 border border-red-900 font-semibold"
                  >
                    <XCircle size={18} className="mr-2" />
                    Fallida
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {(!activeLoans || activeLoans.length === 0) && (
            <div className="text-center p-8 border border-dashed border-white/10 rounded-xl">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500/30" />
              <p className="text-muted-foreground font-medium">¡Ruta completada!</p>
              <p className="text-sm text-muted-foreground mt-1">No hay cobros pendientes para hoy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
