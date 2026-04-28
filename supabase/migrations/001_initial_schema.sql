-- ============================================================
-- CobroSmart - Migration 001: Schema Inicial
-- ============================================================
-- Este script crea/actualiza todas las tablas necesarias para
-- la plataforma CobroSmart.
-- ============================================================

-- ============================================================
-- 1. TABLA: tenants (negocios/prestamistas)
-- ============================================================
-- La tabla ya existe, agregamos columnas faltantes
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS late_fee_rate NUMERIC(6,4) NOT NULL DEFAULT 0.05,
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'DOP';

-- ============================================================
-- 2. TABLA: profiles (extiende auth.users)
-- ============================================================
-- La tabla ya existe, actualizamos constraint de role y agregamos columnas
-- Primero eliminar el constraint existente si hay uno
DO $$
BEGIN
  -- Drop existing check constraint on role if exists
  IF EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage 
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
  END IF;
END $$;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS pin_hash TEXT;

-- Add new role constraint that includes super_admin
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('super_admin', 'admin', 'cobrador'));

-- ============================================================
-- 3. TABLA: clients (deudores)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  cedula TEXT,
  collector_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clients_tenant ON public.clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clients_collector ON public.clients(collector_id);

-- ============================================================
-- 4. TABLA: loans (préstamos)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  principal NUMERIC(12,2) NOT NULL,
  interest_rate NUMERIC(6,4) NOT NULL,
  interest_method TEXT NOT NULL CHECK (interest_method IN ('flat', 'simple_balance', 'french')),
  payment_frequency TEXT NOT NULL CHECK (payment_frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'custom')),
  custom_frequency_days INT,
  installments INT NOT NULL,
  start_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paid', 'refinanced', 'judicial')),
  original_loan_id UUID REFERENCES public.loans(id) ON DELETE SET NULL,
  late_fee_rate NUMERIC(6,4),
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_loans_tenant ON public.loans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_loans_client ON public.loans(client_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON public.loans(status);

-- ============================================================
-- 5. TABLA: payment_schedules (cuotas programadas)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  installment_number INT NOT NULL,
  due_date DATE NOT NULL,
  capital_due NUMERIC(12,2) NOT NULL,
  interest_due NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_schedules_loan ON public.payment_schedules(loan_id);
CREATE INDEX IF NOT EXISTS idx_schedules_due_date ON public.payment_schedules(due_date);

-- ============================================================
-- 6. TABLA: cash_sessions (sesiones de caja)
-- Creada ANTES de payments porque payments la referencia
-- ============================================================
CREATE TABLE IF NOT EXISTS public.cash_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collector_id UUID NOT NULL REFERENCES public.profiles(id),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ,
  expected_total NUMERIC(12,2),
  actual_total NUMERIC(12,2),
  difference NUMERIC(12,2),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed'))
);

CREATE INDEX IF NOT EXISTS idx_cash_sessions_tenant ON public.cash_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_collector ON public.cash_sessions(collector_id);

-- ============================================================
-- 7. TABLA: payments (abonos registrados)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  capital_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  interest_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  mora_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  collected_by UUID NOT NULL REFERENCES public.profiles(id),
  cash_session_id UUID REFERENCES public.cash_sessions(id) ON DELETE SET NULL,
  comprobante_token TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_tenant ON public.payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_loan ON public.payments(loan_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_payments_comprobante ON public.payments(comprobante_token);

-- ============================================================
-- 8. TABLA: cash_transactions (movimientos de caja)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.cash_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cash_session_id UUID NOT NULL REFERENCES public.cash_sessions(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('inflow', 'outflow', 'transfer_in', 'transfer_out')),
  amount NUMERIC(12,2) NOT NULL,
  description TEXT,
  related_loan_id UUID REFERENCES public.loans(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cash_tx_session ON public.cash_transactions(cash_session_id);

-- ============================================================
-- 9. TABLA: guarantees (garantías - opcional)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guarantees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  description TEXT,
  photos TEXT[]
);

CREATE INDEX IF NOT EXISTS idx_guarantees_loan ON public.guarantees(loan_id);

-- ============================================================
-- 10. TABLA: audit_log (registro de auditoría)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant ON public.audit_log(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON public.audit_log(created_at);

-- ============================================================
-- 11. FUNCIÓN: updated_at automático
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para clients
DROP TRIGGER IF EXISTS set_updated_at ON public.clients;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 12. FUNCIÓN: crear profile automáticamente al registrar usuario
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'cobrador')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger en auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
