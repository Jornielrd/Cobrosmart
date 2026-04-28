# CobroSmart

Plataforma SaaS multi-inquilino para la gestión de préstamos y cobros, orientada a prestamistas independientes y pequeñas financieras en República Dominicana.

## Stack Tecnológico

- **Frontend**: React 19 + TypeScript + Vite
- **UI**: Tailwind CSS v4 + shadcn/ui (Radix UI)
- **Backend/DB**: Supabase (PostgreSQL + Auth + Storage)
- **Testing**: Vitest + React Testing Library
- **Despliegue**: Vercel

## Inicio Rápido

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Supabase

# Desarrollo
npm run dev

# Build
npm run build

# Tests
npm test
```

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/          # Componentes base (Button, Input, Card, etc.)
│   ├── layout/      # Layouts y navegación
│   └── shared/      # Componentes compartidos
├── contexts/        # React Context (Auth)
├── hooks/           # Custom hooks
├── lib/             # Supabase client, utilidades
├── pages/           # Páginas de la app
│   ├── admin/       # Panel administrador
│   ├── cobrador/    # Interfaz cobrador (mobile-first)
│   └── superadmin/  # Gestión de tenants
├── router/          # Configuración de rutas
├── tests/           # Tests unitarios
├── types/           # Tipos TypeScript
└── utils/           # Lógica de negocio
```

## Roles

| Rol | Acceso |
|-----|--------|
| **Super Admin** | Todo: gestión de tenants, usuarios, datos de todos los negocios |
| **Admin** | Dashboard, clientes, préstamos, caja, configuración de su negocio |
| **Cobrador** | Registro de pagos, sesión de caja, clientes asignados |

## Base de Datos

10 tablas con Row Level Security (RLS) para aislamiento por tenant:
`tenants`, `profiles`, `clients`, `loans`, `payment_schedules`, `payments`, `cash_sessions`, `cash_transactions`, `guarantees`, `audit_log`

## Variables de Entorno

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```
