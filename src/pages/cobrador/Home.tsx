import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, Users, Clock } from 'lucide-react'

export function CobradorHomePage() {
  const { profile } = useAuth()

  const stats = [
    {
      title: 'Cobrado Hoy',
      value: '—',
      icon: DollarSign,
      color: 'text-green-600 bg-green-50',
    },
    {
      title: 'Clientes por Cobrar',
      value: '—',
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'Cuotas Vencidas',
      value: '—',
      icon: Clock,
      color: 'text-red-600 bg-red-50',
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Hola, {profile?.full_name}
        </h1>
        <p className="text-sm text-gray-500">Tu resumen del día</p>
      </div>

      <div className="grid gap-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className={`rounded-lg p-2.5 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cobros Pendientes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-gray-400 py-8">
            Se habilitará en Fase 2
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
