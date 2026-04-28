-- ============================================================
-- CobroSmart - Migration 002: Row Level Security Policies
-- ============================================================
-- Aislamiento total de datos por tenant_id.
-- Super admin tiene acceso a todo.
-- Cobradores tienen acceso limitado.
-- ============================================================

-- ============================================================
-- Helper function: obtener tenant_id del usuario actual
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_my_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Helper function: obtener rol del usuario actual
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================================
-- TENANTS
-- ============================================================
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenants_select" ON public.tenants;
CREATE POLICY "tenants_select" ON public.tenants
  FOR SELECT USING (
    public.get_my_role() = 'super_admin'
    OR id = public.get_my_tenant_id()
  );

DROP POLICY IF EXISTS "tenants_insert" ON public.tenants;
CREATE POLICY "tenants_insert" ON public.tenants
  FOR INSERT WITH CHECK (
    public.get_my_role() = 'super_admin'
  );

DROP POLICY IF EXISTS "tenants_update" ON public.tenants;
CREATE POLICY "tenants_update" ON public.tenants
  FOR UPDATE USING (
    public.get_my_role() = 'super_admin'
    OR (id = public.get_my_tenant_id() AND public.get_my_role() = 'admin')
  );

-- ============================================================
-- PROFILES
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
    OR id = auth.uid()
  );

DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (
    public.get_my_role() = 'super_admin'
    OR (tenant_id = public.get_my_tenant_id() AND public.get_my_role() = 'admin')
    OR id = auth.uid()
  );

DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (
    public.get_my_role() = 'super_admin'
    OR id = auth.uid()
    OR (tenant_id = public.get_my_tenant_id() AND public.get_my_role() = 'admin')
  );

-- ============================================================
-- CLIENTS
-- ============================================================
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_tenant_isolation" ON public.clients;
CREATE POLICY "clients_tenant_isolation" ON public.clients
  FOR ALL USING (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );

-- ============================================================
-- LOANS
-- ============================================================
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "loans_tenant_isolation" ON public.loans;
CREATE POLICY "loans_tenant_isolation" ON public.loans
  FOR SELECT USING (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );

DROP POLICY IF EXISTS "loans_admin_write" ON public.loans;
CREATE POLICY "loans_admin_write" ON public.loans
  FOR INSERT WITH CHECK (
    public.get_my_role() IN ('super_admin', 'admin')
    AND (public.get_my_role() = 'super_admin' OR tenant_id = public.get_my_tenant_id())
  );

DROP POLICY IF EXISTS "loans_admin_update" ON public.loans;
CREATE POLICY "loans_admin_update" ON public.loans
  FOR UPDATE USING (
    public.get_my_role() IN ('super_admin', 'admin')
    AND (public.get_my_role() = 'super_admin' OR tenant_id = public.get_my_tenant_id())
  );

-- ============================================================
-- PAYMENT_SCHEDULES
-- ============================================================
ALTER TABLE public.payment_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "schedules_tenant_isolation" ON public.payment_schedules;
CREATE POLICY "schedules_tenant_isolation" ON public.payment_schedules
  FOR ALL USING (
    public.get_my_role() = 'super_admin'
    OR EXISTS (
      SELECT 1 FROM public.loans 
      WHERE loans.id = payment_schedules.loan_id 
      AND loans.tenant_id = public.get_my_tenant_id()
    )
  );

-- ============================================================
-- PAYMENTS
-- ============================================================
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payments_select" ON public.payments;
CREATE POLICY "payments_select" ON public.payments
  FOR SELECT USING (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );

DROP POLICY IF EXISTS "payments_insert" ON public.payments;
CREATE POLICY "payments_insert" ON public.payments
  FOR INSERT WITH CHECK (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );

-- ============================================================
-- CASH_SESSIONS
-- ============================================================
ALTER TABLE public.cash_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cash_sessions_tenant_isolation" ON public.cash_sessions;
CREATE POLICY "cash_sessions_tenant_isolation" ON public.cash_sessions
  FOR ALL USING (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );

-- ============================================================
-- CASH_TRANSACTIONS
-- ============================================================
ALTER TABLE public.cash_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cash_tx_tenant_isolation" ON public.cash_transactions;
CREATE POLICY "cash_tx_tenant_isolation" ON public.cash_transactions
  FOR ALL USING (
    public.get_my_role() = 'super_admin'
    OR EXISTS (
      SELECT 1 FROM public.cash_sessions 
      WHERE cash_sessions.id = cash_transactions.cash_session_id
      AND cash_sessions.tenant_id = public.get_my_tenant_id()
    )
  );

-- ============================================================
-- GUARANTEES
-- ============================================================
ALTER TABLE public.guarantees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "guarantees_tenant_isolation" ON public.guarantees;
CREATE POLICY "guarantees_tenant_isolation" ON public.guarantees
  FOR ALL USING (
    public.get_my_role() = 'super_admin'
    OR EXISTS (
      SELECT 1 FROM public.loans 
      WHERE loans.id = guarantees.loan_id 
      AND loans.tenant_id = public.get_my_tenant_id()
    )
  );

-- ============================================================
-- AUDIT_LOG
-- ============================================================
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "audit_select" ON public.audit_log;
CREATE POLICY "audit_select" ON public.audit_log
  FOR SELECT USING (
    public.get_my_role() = 'super_admin'
    OR (tenant_id = public.get_my_tenant_id() AND public.get_my_role() = 'admin')
  );

DROP POLICY IF EXISTS "audit_insert" ON public.audit_log;
CREATE POLICY "audit_insert" ON public.audit_log
  FOR INSERT WITH CHECK (
    public.get_my_role() = 'super_admin'
    OR tenant_id = public.get_my_tenant_id()
  );
