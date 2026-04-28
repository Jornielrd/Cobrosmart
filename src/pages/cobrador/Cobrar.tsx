import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign } from 'lucide-react'

export function CobrarPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Registrar Cobro</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buscar Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <DollarSign className="h-10 w-10 mb-2" />
            <p className="text-sm">Se habilitará en Fase 2</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
