import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Landmark, Plus } from 'lucide-react'

export function PrestamosPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Préstamos</h1>
          <p className="text-gray-500">Control de préstamos activos</p>
        </div>
        <Button disabled>
          <Plus className="h-4 w-4" />
          Nuevo Préstamo
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Préstamos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Landmark className="h-12 w-12 mb-3" />
            <p className="text-sm">No hay préstamos registrados</p>
            <p className="text-xs mt-1">Se habilitará en Fase 1</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
