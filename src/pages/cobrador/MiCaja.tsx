import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet } from 'lucide-react'

export function MiCajaPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Mi Caja</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sesión de Caja</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <Wallet className="h-10 w-10 mb-2" />
            <p className="text-sm">Se habilitará en Fase 3</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
