import { getCashSessionsByDate } from '@/app/actions/cash'
import { Card } from '@/components/ui/card'
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react'

interface CashSession {
  id: string
  start_amount: number
  expected_end_amount: number
  actual_end_amount: number | null
  status: string
  profiles: { full_name: string } | null
}

export default async function AdminCashSessions() {
  const sessions = await getCashSessionsByDate() as unknown as CashSession[]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pit Stop (Caja Fuerte)</h1>
          <p className="text-muted-foreground mt-1">Monitoreo de cuadres de caja y alertas de telemetría.</p>
        </div>
      </div>

      <div className="grid gap-6">
        {sessions?.map((session) => {
          const expected = Number(session.expected_end_amount)
          const actual = Number(session.actual_end_amount)
          const isOpen = session.status === 'open'
          const isDiscrepancy = !isOpen && actual !== expected
          const discrepancyAmount = actual - expected

          return (
            <Card key={session.id} className={`overflow-hidden border-white/5 bg-card/40 backdrop-blur-sm ${isDiscrepancy ? 'border-destructive/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : ''}`}>
              <div className="flex flex-col md:flex-row">
                <div className="p-6 md:w-1/3 border-b md:border-b-0 md:border-r border-white/5 bg-secondary/20">
                  <p className="text-sm text-muted-foreground mb-1">Cobrador</p>
                  <h3 className="text-xl font-bold">{session.profiles?.full_name}</h3>
                  <div className="mt-4 flex items-center gap-2 text-sm">
                    {isOpen ? (
                      <span className="flex items-center text-blue-400 bg-blue-400/10 px-2 py-1 rounded-full">
                        <Clock size={14} className="mr-1" /> En Ruta
                      </span>
                    ) : isDiscrepancy ? (
                      <span className="flex items-center text-destructive bg-destructive/10 px-2 py-1 rounded-full">
                        <AlertCircle size={14} className="mr-1" /> Avería Detectada
                      </span>
                    ) : (
                      <span className="flex items-center text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
                        <CheckCircle2 size={14} className="mr-1" /> Cuadre Perfecto
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="p-6 md:w-2/3 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Bolsa Inicial</p>
                    <p className="text-lg font-semibold">RD${Number(session.start_amount).toLocaleString('es-DO')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Esperado</p>
                    <p className="text-lg font-bold text-primary">RD${expected.toLocaleString('es-DO')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Físico Entregado</p>
                    <p className="text-lg font-semibold">{isOpen ? '---' : `RD$${actual.toLocaleString('es-DO')}`}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Diferencia</p>
                    <p className={`text-lg font-bold ${
                      isOpen ? 'text-muted-foreground' : 
                      discrepancyAmount === 0 ? 'text-emerald-500' : 
                      'text-destructive'
                    }`}>
                      {isOpen ? '---' : discrepancyAmount === 0 ? 'RD$0.00' : `RD$${discrepancyAmount.toLocaleString('es-DO')}`}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )
        })}

        {(!sessions || sessions.length === 0) && (
          <div className="text-center p-12 border border-dashed border-white/10 rounded-xl bg-card/20">
            <p className="text-muted-foreground">No hay sesiones de caja para la fecha seleccionada.</p>
          </div>
        )}
      </div>
    </div>
  )
}
