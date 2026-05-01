# CobroSmart RD - Contexto del Proyecto

Stack: Next.js 16 (App Router), Supabase, Tailwind CSS 4.

Objetivo: Sistema de gestión de cobros y préstamos multi-tenant (SaaS) diseñado para prestamistas en República Dominicana.

---

## Estado Actual Detallado

### Estructura del Proyecto
El proyecto sigue la arquitectura moderna de Next.js con Server Actions para la lógica de negocio.

- **Raíz del Proyecto**:
  - `package.json`: Scripts y dependencias (Next.js 16, Supabase SSR).
  - `.env.example`: Plantilla para variables de entorno de Supabase.
  - `supabase/`: Carpeta con migraciones SQL y seed.
    - `migrations/`: 001 (Core), 002 (Business), 003 (Security).
  - `AGENTS.md`: Reglas específicas para el desarrollo con Next.js 16.
  - `README.md`: Guía de inicio rápido y despliegue.

- **Carpeta `src/`**:
  - `app/`: Rutas del App Router.
    - `(auth)/login`: Interfaz de acceso con Glassmorphism.
    - `admin/`: Dashboard y gestión para prestamistas (Admin).
    - `collector/`: Interfaz móvil optimizada para cobradores.
    - `actions/`: Server Actions para Auth, Loans, Cash, etc.
  - `lib/`: Configuraciones de Supabase (client/server).
  - `components/`: Componentes UI reutilizables (shadcn-like).

---

## Arquitectura de Datos (Supabase)

El sistema es **Multi-tenant**. El aislamiento se logra mediante una columna `tenant_id` en todas las tablas clave y políticas de **Row Level Security (RLS)**.

### Tablas Principales:
1. `tenants`: Cada registro es un prestamista independiente.
2. `profiles`: Usuarios (admin o collector) vinculados a un tenant.
3. `clients`: Clientes a los que se les presta dinero.
4. `loans`: Préstamos (Cuota Fija o Rédito/Crédito).
5. `payments`: Registro de abonos.
6. `cash_sessions`: Gestión de "Cierre de Caja" para control de cobradores.
7. `approved_emails`: Lista VIP para autorizar nuevos administradores.

---

## Funcionalidades Implementadas

1. **Seguridad VIP**: Solo los correos en la lista `approved_emails` pueden registrarse como administradores.
2. **Motor Financiero**: Lógica para préstamos de cuota fija y rédito (abonos a capital).
3. **Cierre de Caja**: Flujo de apertura y cierre de jornada para cobradores con detección de descuadres.
4. **Dashboard Admin**: Telemetría en tiempo real de cobros, préstamos y alertas de caja.
5. **Panel Cobrador**: Interfaz simplificada con geolocalización y acceso rápido a llamadas.

---

## Guía de Despliegue

1. **Supabase**:
   - Crear proyecto y ejecutar migraciones en `supabase/migrations/`.
   - Insertar el correo del cliente en `approved_emails`.
2. **Vercel**:
   - Conectar repo y configurar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## Próximos Pasos Recomendados

1. **Módulo de Reportes**: Generación de reportes semanales/mensuales en PDF.
2. **WhatsApp Integration**: Mejora de los deep links para enviar recibos automáticos.
3. **PWA**: Configurar manifest y service worker para uso offline en calle.
