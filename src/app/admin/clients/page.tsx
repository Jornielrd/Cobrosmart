import { getClients } from '@/app/actions/loans'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Search, MapPin, Phone } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default async function AdminClients() {
  const clients = await getClients()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Clientes</h1>
          <p className="text-muted-foreground mt-1">Directorio de clientes activos y su historial.</p>
        </div>
        <Button className="gap-2">
          <Plus size={18} />
          Nuevo Cliente
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-white/5">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
          <CardTitle>Directorio</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Buscar cliente..." 
              className="pl-9 bg-background/50 border-white/10"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-white/5">
            {clients?.map((client) => (
              <div key={client.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-lg font-bold text-primary">
                    {client.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{client.full_name}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1"><Phone size={14} /> {client.phone}</span>
                      <span className="flex items-center gap-1"><MapPin size={14} /> {client.address || 'Sin dirección'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="border-white/10">Ver Perfil</Button>
                  <Button size="sm">Aprobar Préstamo</Button>
                </div>
              </div>
            ))}

            {(!clients || clients.length === 0) && (
              <div className="p-12 text-center text-muted-foreground">
                <UsersIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>Aún no hay clientes registrados en el sistema.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
