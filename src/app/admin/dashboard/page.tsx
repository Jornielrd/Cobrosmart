import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpRight, Users, CreditCard, Activity, AlertTriangle } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()
  
  // Obtener perfil para el tenant
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user?.id)
    .single()

  if (!profile) return <div>Error cargando perfil</div>

  // Fetch basic stats
  const { count: clientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', profile.tenant_id)

  const { data: activeLoans } = await supabase
    .from('loans')
    .select('amount')
    .eq('tenant_id', profile.tenant_id)
    .eq('status', 'active')

  const totalCapitalInStreet = activeLoans?.reduce((acc, loan) => acc + Number(loan.amount), 0) || 0

  // Pagos de hoy
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const { data: todayPayments } = await supabase
    .from('payments')
    .select('amount')
    .eq('tenant_id', profile.tenant_id)
    .gte('created_at', today.toISOString())

  const todayCollection = todayPayments?.reduce((acc, p) => acc + Number(p.amount), 0) || 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard de Telemetría</h1>
        <p className="text-muted-foreground mt-2">Visión global del flujo de caja y operaciones.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1 */}
        <Card className="bg-card/50 backdrop-blur-sm border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Capital en Calle</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RD${totalCapitalInStreet.toLocaleString('es-DO')}</div>
            <p className="text-xs text-muted-foreground mt-1">Préstamos activos</p>
          </CardContent>
        </Card>

        {/* Metric 2 */}
        <Card className="bg-card/50 backdrop-blur-sm border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Recaudación Hoy</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">RD${todayCollection.toLocaleString('es-DO')}</div>
            <p className="text-xs text-emerald-500/70 mt-1 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> En tiempo real
            </p>
          </CardContent>
        </Card>

        {/* Metric 3 */}
        <Card className="bg-card/50 backdrop-blur-sm border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Clientes Activos</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clientsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Registrados en el sistema</p>
          </CardContent>
        </Card>

        {/* Metric 4 - Alertas */}
        <Card className="bg-destructive/10 border-destructive/20 relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Averías (Pit Stop)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">0</div>
            <p className="text-xs text-destructive/80 mt-1">Descuadres detectados hoy</p>
          </CardContent>
        </Card>
      </div>

      {/* Placeholder for charts or recent activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-white/5 bg-card/30">
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">
              Gráfico de recuadación irá aquí...
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-white/5 bg-card/30">
          <CardHeader>
            <CardTitle>Rutas de Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">
              Lista de cobradores en calle...
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
