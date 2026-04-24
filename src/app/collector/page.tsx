import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MapPin, Phone, CheckCircle2, XCircle } from 'lucide-react'

export default async function CollectorDashboard() {
  const supabase = await createClient()
  
  // 1. Obtener sesión actual (Pit Stop)
  const { data: { user } } = await supabase.auth.getUser()
  const { data: session } = await supabase
    .from('cash_sessions')
    .select('id, expected_end_amount')
    .eq('collector_id', user?.id)
    .eq('status', 'open')
    .single()

  // 2. Obtener lista de clientes/prestamos activos para cobrar
  // En un sistema real, aquí filtraríamos por "fecha de cobro = hoy"
  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user?.id)
    .single()

  const { data: activeLoans } = await supabase
    .from('loans')
    .select(`
      id, amount,
      clients (full_name, address, phone)
    `)
    .eq('tenant_id', profile?.tenant_id)
    .eq('status', 'active')

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-6">
        <div className="h-20 w-20 bg-destructive/20 rounded-full flex items-center justify-center mb-4 border border-destructive/30">
          <XCircle className="h-10 w-10 text-destructive" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Caja Cerrada</h2>
          <p className="text-muted-foreground">Debes abrir tu sesión de caja (Pit Stop) para empezar a cobrar.</p>
        </div>
        <Button className="w-full text-lg h-14" variant="outline">Ir a Pit Stop</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Session Header */}
      <div className="glass rounded-xl p-4 flex items-center justify-between border-primary/20 bg-primary/5">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Bolsa Actual</p>
          <p className="text-2xl font-bold text-primary">RD${Number(session.expected_end_amount).toLocaleString('es-DO')}</p>
        </div>
        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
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
                  </div>
                  <a href={`tel:${loan.clients?.phone}`} className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary hover:bg-secondary/80">
                    <Phone size={18} />
                  </a>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/5 flex gap-3">
                  <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                    <CheckCircle2 size={18} className="mr-2" />
                    Pago
                  </Button>
                  <Button variant="destructive" className="flex-1 bg-red-950 text-red-500 hover:bg-red-900 border border-red-900">
                    <XCircle size={18} className="mr-2" />
                    Fallida
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {(!activeLoans || activeLoans.length === 0) && (
            <div className="text-center p-8 border border-dashed border-white/10 rounded-xl">
              <p className="text-muted-foreground">No hay cobros asignados para hoy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
