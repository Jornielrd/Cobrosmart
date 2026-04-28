import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { CobradorLayout } from '@/components/layout/CobradorLayout'
import { LoginPage } from '@/pages/Login'
import { DashboardPage } from '@/pages/admin/Dashboard'
import { ClientesPage } from '@/pages/admin/Clientes'
import { PrestamosPage } from '@/pages/admin/Prestamos'
import { CajaPage } from '@/pages/admin/Caja'
import { ConfiguracionPage } from '@/pages/admin/Configuracion'
import { CobradorHomePage } from '@/pages/cobrador/Home'
import { CobrarPage } from '@/pages/cobrador/Cobrar'
import { MiCajaPage } from '@/pages/cobrador/MiCaja'
import { TenantsPage } from '@/pages/superadmin/Tenants'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'clientes', element: <ClientesPage /> },
      { path: 'prestamos', element: <PrestamosPage /> },
      { path: 'caja', element: <CajaPage /> },
      { path: 'configuracion', element: <ConfiguracionPage /> },
    ],
  },
  {
    path: '/cobrador',
    element: (
      <ProtectedRoute allowedRoles={['cobrador']}>
        <CobradorLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <CobradorHomePage /> },
      { path: 'cobrar', element: <CobrarPage /> },
      { path: 'caja', element: <MiCajaPage /> },
    ],
  },
  {
    path: '/superadmin',
    element: (
      <ProtectedRoute allowedRoles={['super_admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'tenants', element: <TenantsPage /> },
      { index: true, element: <Navigate to="/superadmin/tenants" replace /> },
    ],
  },
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
