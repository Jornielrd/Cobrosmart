import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Landmark, DollarSign, AlertTriangle } from 'lucide-react'

export function DashboardPage() {
  const { profile } = useAuth()

  const stats = [
    {
      title: 'Clientes',
      value: '—',
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'Préstamos Activos',
      value: '—',
      icon: Landmark,
      color: 'text-green-600 bg-green-50',
    },
    {
      title: 'Cobrado Hoy',
      value: '—',
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      title: 'En Mora',
      value: '—',
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">
          Bienvenido, {profile?.full_name}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                {stat.title}
              </CardTitle>
              <div className={`rounded-lg p-2 ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <p className="text-xs text-gray-400 mt-1">
                Se activará en Fase 1
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Landmark className="h-12 w-12 mb-3" />
            <p className="text-sm">No hay actividad registrada aún</p>
            <p className="text-xs mt-1">Los pagos y préstamos aparecerán aquí</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
