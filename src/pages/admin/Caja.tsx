import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet } from 'lucide-react'

export function CajaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Caja</h1>
        <p className="text-gray-500">Sesiones de caja y conciliación</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sesiones de Caja</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Wallet className="h-12 w-12 mb-3" />
            <p className="text-sm">No hay sesiones de caja</p>
            <p className="text-xs mt-1">Se habilitará en Fase 3</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
