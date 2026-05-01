# CobroSmart RD 🇩🇴

Plataforma SaaS Premium para la gestión de préstamos y cobros a domicilio. Diseñada para prestamistas independientes y agencias que buscan profesionalizar su operación con costo $0 de infraestructura.

## 🚀 Inicio Rápido

### 1. Requisitos
- Node.js 20+
- Cuenta en [Supabase](https://supabase.com)
- Cuenta en [Vercel](https://vercel.com)

### 2. Instalación Local
```bash
git clone https://github.com/Jornielrd/Cobrosmart.git
cd Cobrosmart
npm install
cp .env.example .env.local
```

### 3. Base de Datos
Ejecuta los scripts en `supabase/migrations/` en el SQL Editor de tu proyecto de Supabase.

### 4. Ejecutar
```bash
npm run dev
```

## 🛡️ Lista VIP (Seguridad)
Para autorizar a un nuevo prestamista (Administrador), debes insertar su correo manualmente en la tabla `approved_emails`:
```sql
INSERT INTO approved_emails (email) VALUES ('correo@ejemplo.com');
```

## 🏗️ Estructura del Proyecto
- **Frontend**: Next.js 16 + Tailwind CSS 4.
- **Backend**: Supabase (PostgreSQL + RLS + Auth).
- **Lógica**: Server Actions para máxima seguridad y velocidad.

## 📄 Licencia
Privado - Propiedad de Jornielrd.
