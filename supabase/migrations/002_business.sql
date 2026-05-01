-- Tabla de Clientes
create table clients (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  full_name text not null,
  phone text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Préstamos
create table loans (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  client_id uuid references clients(id) on delete cascade not null,
  amount decimal(12,2) not null,
  interest_rate decimal(5,2) not null,
  loan_type text check (loan_type in ('fixed', 'credit')) not null,
  periods integer, -- Cantidad de cuotas (requerido para cuota fija)
  frequency text check (frequency in ('daily', 'weekly', 'biweekly', 'monthly')) default 'monthly',
  status text check (status in ('active', 'completed', 'defaulted')) default 'active' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Pagos
create table payments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  loan_id uuid references loans(id) on delete cascade not null,
  collector_id uuid references auth.users not null,
  amount decimal(12,2) not null,
  payment_type text check (payment_type in ('installment', 'capital_only', 'interest_only')) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Visitas (No pago)
create table visits (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  client_id uuid references clients(id) on delete cascade not null,
  collector_id uuid references auth.users not null,
  reason text not null,
  latitude float8,
  longitude float8,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Sesiones de Caja (Cierre de Caja)
create table cash_sessions (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  collector_id uuid references auth.users not null,
  start_amount decimal(12,2) default 0 not null,
  expected_end_amount decimal(12,2) default 0 not null,
  actual_end_amount decimal(12,2),
  status text check (status in ('open', 'closed')) default 'open' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  closed_at timestamp with time zone
);
