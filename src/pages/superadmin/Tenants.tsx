import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Plus, Building2, UserPlus, X } from 'lucide-react'
import type { Tenant } from '@/types/database'
import { formatDate } from '@/lib/utils'

interface TenantWithCount extends Tenant {
  user_count?: number
}

export function TenantsPage() {
  const [tenants, setTenants] = useState<TenantWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateTenant, setShowCreateTenant] = useState(false)
  const [showCreateUser, setShowCreateUser] = useState<string | null>(null)

  const [newTenantName, setNewTenantName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPassword, setNewUserPassword] = useState('')
  const [newUserName, setNewUserName] = useState('')
  const [newUserRole, setNewUserRole] = useState<'admin' | 'cobrador'>('admin')
  const [newUserPin, setNewUserPin] = useState('')

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchTenants = useCallback(async () => {
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tenants:', error)
      return
    }
    setTenants((data as TenantWithCount[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTenants()
  }, [fetchTenants])

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('tenants')
      .insert({ business_name: newTenantName })

    if (error) {
      setMessage({ type: 'error', text: `Error: ${error.message}` })
    } else {
      setMessage({ type: 'success', text: 'Tenant creado exitosamente' })
      setNewTenantName('')
      setShowCreateTenant(false)
      fetchTenants()
    }
    setSaving(false)
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!showCreateUser) return
    setSaving(true)
    setMessage(null)

    const email = newUserRole === 'cobrador'
      ? `c-${Date.now()}@cobrosmart.app`
      : newUserEmail

    const password = newUserRole === 'cobrador' ? newUserPin : newUserPassword

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError || !authData.user) {
      setMessage({ type: 'error', text: `Error creando usuario: ${authError?.message}` })
      setSaving(false)
      return
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: authData.user.id,
        tenant_id: showCreateUser,
        role: newUserRole,
        full_name: newUserName,
        pin_hash: newUserRole === 'cobrador' ? newUserPin : null,
      })

    if (profileError) {
      setMessage({ type: 'error', text: `Error creando perfil: ${profileError.message}` })
    } else {
      setMessage({ type: 'success', text: `Usuario "${newUserName}" creado exitosamente` })
      setNewUserEmail('')
      setNewUserPassword('')
      setNewUserName('')
      setNewUserPin('')
      setNewUserRole('admin')
      setShowCreateUser(null)
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Tenants</h1>
          <p className="text-gray-500">Administra negocios y usuarios</p>
        </div>
        <Button onClick={() => setShowCreateTenant(true)}>
          <Plus className="h-4 w-4" />
          Nuevo Tenant
        </Button>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-sm ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {showCreateTenant && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Crear Nuevo Tenant</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateTenant(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTenant} className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Nombre del negocio"
                  value={newTenantName}
                  onChange={(e) => setNewTenantName(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Creando...' : 'Crear'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {showCreateUser && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Crear Usuario</CardTitle>
                <CardDescription>
                  Para tenant: {tenants.find(t => t.id === showCreateUser)?.business_name}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateUser(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewUserRole('admin')}
                  className={`flex-1 rounded-lg border-2 p-3 text-sm font-medium transition-colors ${
                    newUserRole === 'admin'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-500'
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => setNewUserRole('cobrador')}
                  className={`flex-1 rounded-lg border-2 p-3 text-sm font-medium transition-colors ${
                    newUserRole === 'cobrador'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-500'
                  }`}
                >
                  Cobrador
                </button>
              </div>

              <div className="space-y-2">
                <Label>Nombre completo</Label>
                <Input
                  placeholder="Nombre del usuario"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  required
                />
              </div>

              {newUserRole === 'admin' ? (
                <>
                  <div className="space-y-2">
                    <Label>Correo electrónico</Label>
                    <Input
                      type="email"
                      placeholder="admin@ejemplo.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contraseña</Label>
                    <Input
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label>PIN de acceso (4-6 dígitos)</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="Ej: 1234"
                    value={newUserPin}
                    onChange={(e) => setNewUserPin(e.target.value.replace(/\D/g, ''))}
                    required
                    minLength={4}
                    className="text-center text-xl tracking-[0.5em]"
                  />
                </div>
              )}

              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Creando...' : 'Crear Usuario'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : tenants.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Building2 className="h-12 w-12 mb-3" />
            <p className="text-sm">No hay tenants creados</p>
            <p className="text-xs mt-1">Crea el primer negocio para empezar</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {tenants.map((tenant) => (
            <Card key={tenant.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 font-bold text-sm">
                    {tenant.business_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{tenant.business_name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-gray-400 font-mono">{tenant.id.slice(0, 8)}...</p>
                      <Badge variant="secondary">{formatDate(tenant.created_at)}</Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateUser(tenant.id)}
                >
                  <UserPlus className="h-4 w-4" />
                  Agregar Usuario
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
