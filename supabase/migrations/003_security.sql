-- Habilitar RLS en todas las tablas
alter table approved_emails enable row level security;
alter table tenants enable row level security;
alter table profiles enable row level security;
alter table clients enable row level security;
alter table loans enable row level security;
alter table payments enable row level security;
alter table visits enable row level security;
alter table cash_sessions enable row level security;

-- Poliza Lista VIP
create policy "Anyone can read approved emails"
  on approved_emails for select
  using (true);

create policy "Anon can delete their used email"
  on approved_emails for delete
  using (true);

-- Función helper para obtener el tenant_id del usuario actual
create or replace function get_my_tenant_id()
returns uuid as $$
  select tenant_id from profiles where id = auth.uid()
$$ language sql security definer;

-- Polizas por tenant
create policy "Users can view their own tenant"
  on tenants for select
  using (id = get_my_tenant_id());

create policy "Users can view profiles in their tenant"
  on profiles for select
  using (tenant_id = get_my_tenant_id());

create policy "Users can insert their own profile"
  on profiles for insert
  with check (id = auth.uid());

create policy "Users can manage clients in their tenant"
  on clients for all
  using (tenant_id = get_my_tenant_id());

create policy "Users can manage loans in their tenant"
  on loans for all
  using (tenant_id = get_my_tenant_id());

create policy "Users can manage payments in their tenant"
  on payments for all
  using (tenant_id = get_my_tenant_id());

create policy "Users can manage visits in their tenant"
  on visits for all
  using (tenant_id = get_my_tenant_id());

create policy "Users can manage cash_sessions in their tenant"
  on cash_sessions for all
  using (tenant_id = get_my_tenant_id());
