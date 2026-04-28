import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function ConfiguracionPage() {
  const { profile, user } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-500">Ajustes de tu cuenta y negocio</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de Usuario</CardTitle>
          <CardDescription>Datos de tu cuenta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Nombre</p>
              <p className="font-medium text-gray-900">{profile?.full_name ?? '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Correo</p>
              <p className="font-medium text-gray-900">{user?.email ?? '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Rol</p>
              <Badge variant={profile?.role === 'super_admin' ? 'default' : 'secondary'}>
                {profile?.role?.replace('_', ' ') ?? '—'}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-gray-500">Tenant ID</p>
              <p className="font-mono text-xs text-gray-600">{profile?.tenant_id ?? '—'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
