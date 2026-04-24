import { getLoansByTenant } from '@/app/actions/loans'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Filter } from 'lucide-react'

interface LoanWithClient {
  id: string
  amount: number
  interest_rate: number
  loan_type: string
  status: string
  clients: { full_name: string } | null
}

export default async function AdminLoans() {
  const loans = await getLoansByTenant() as unknown as LoanWithClient[]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cartera de Préstamos</h1>
          <p className="text-muted-foreground mt-1">Gestión de créditos activos, cuotas y réditos.</p>
        </div>
        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus size={18} />
          Nuevo Desembolso
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-white/5">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
          <CardTitle>Todos los préstamos</CardTitle>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter size={14} /> Filtrar
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-secondary/30">
                <tr>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Monto (Capital)</th>
                  <th className="px-6 py-4 font-medium">Tipo</th>
                  <th className="px-6 py-4 font-medium">Tasa</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loans?.map((loan) => (
                  <tr key={loan.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-medium">{loan.clients?.full_name}</td>
                    <td className="px-6 py-4 text-emerald-400 font-semibold">RD${Number(loan.amount).toLocaleString('es-DO')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${loan.loan_type === 'fixed' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'}`}>
                        {loan.loan_type === 'fixed' ? 'Cuota Fija' : 'Rédito'}
                      </span>
                    </td>
                    <td className="px-6 py-4">{loan.interest_rate}%</td>
                    <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        loan.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        loan.status === 'defaulted' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                      }`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">Detalles</Button>
                    </td>
                  </tr>
                ))}
                
                {(!loans || loans.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      No hay préstamos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
