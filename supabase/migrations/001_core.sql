-- 1. Habilitar extensiones necesarias
create extension if not exists "uuid-ossp";

-- Tabla de Lista VIP para fundadores (Prestamistas autorizados)
create table approved_emails (
  email text primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Inquilinos (Multi-tenant)
create table tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla de Perfiles (Usuarios)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  tenant_id uuid references tenants(id) on delete cascade,
  full_name text,
  role text check (role in ('admin', 'collector')) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
