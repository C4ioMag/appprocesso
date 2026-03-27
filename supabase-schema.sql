-- VisaCheck - Supabase Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Roles ────────────────────────────────────────────────────────
create type user_role as enum ('user', 'admin');
create type case_type as enum ('marriage', 'work_visa');
create type case_status as enum ('draft', 'in_progress', 'completed', 'reviewed');
create type issue_type as enum ('inconsistency', 'missing', 'typo', 'conflict', 'weak_evidence');
create type issue_severity as enum ('critical', 'major', 'minor', 'info');

-- ── Users / Profiles ─────────────────────────────────────────────
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  nationality text,
  role user_role not null default 'user',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Admins can view all profiles" on profiles
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ── Cases ────────────────────────────────────────────────────────
create table cases (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  type case_type not null,
  status case_status not null default 'draft',
  title text not null,
  answers jsonb default '{}',
  score integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table cases enable row level security;

create policy "Users can manage own cases" on cases
  for all using (auth.uid() = user_id);

create policy "Admins can view all cases" on cases
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update all cases" on cases
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ── Score Breakdowns ─────────────────────────────────────────────
create table score_breakdowns (
  id uuid primary key default uuid_generate_v4(),
  case_id uuid not null references cases(id) on delete cascade,
  overall integer not null,
  consistency integer not null default 0,
  completeness integer not null default 0,
  documentary integer not null default 0,
  chronological integer not null default 0,
  evidence_quality integer not null default 0,
  risk_signals integer not null default 0,
  relationship_stability integer,
  employment_stability integer,
  created_at timestamptz default now()
);

alter table score_breakdowns enable row level security;

create policy "Users can view own score breakdowns" on score_breakdowns
  for select using (
    exists (select 1 from cases where id = case_id and user_id = auth.uid())
  );

-- ── Validation Issues ────────────────────────────────────────────
create table validation_issues (
  id uuid primary key default uuid_generate_v4(),
  case_id uuid not null references cases(id) on delete cascade,
  type issue_type not null,
  severity issue_severity not null,
  field text,
  title text not null,
  description text not null,
  suggestion text,
  created_at timestamptz default now()
);

alter table validation_issues enable row level security;

create policy "Users can view own issues" on validation_issues
  for select using (
    exists (select 1 from cases where id = case_id and user_id = auth.uid())
  );

-- ── Case Documents ───────────────────────────────────────────────
create table case_documents (
  id uuid primary key default uuid_generate_v4(),
  case_id uuid not null references cases(id) on delete cascade,
  name text not null,
  url text not null,
  file_type text,
  size_bytes bigint,
  created_at timestamptz default now()
);

alter table case_documents enable row level security;

create policy "Users can manage own documents" on case_documents
  for all using (
    exists (select 1 from cases where id = case_id and user_id = auth.uid())
  );

-- ── Admin Notes ──────────────────────────────────────────────────
create table admin_notes (
  id uuid primary key default uuid_generate_v4(),
  case_id uuid not null references cases(id) on delete cascade,
  admin_id uuid not null references profiles(id),
  note text not null,
  created_at timestamptz default now()
);

alter table admin_notes enable row level security;

create policy "Admins can manage notes" on admin_notes
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ── Scoring Rules ────────────────────────────────────────────────
create table scoring_rules (
  id uuid primary key default uuid_generate_v4(),
  category text not null,
  weight integer not null default 0,
  description text,
  enabled boolean not null default true,
  updated_at timestamptz default now()
);

insert into scoring_rules (category, weight, description) values
  ('consistency', 20, 'Consistência entre as informações fornecidas'),
  ('completeness', 20, 'Completude dos dados do formulário'),
  ('documentary', 20, 'Força documental das evidências'),
  ('chronological', 15, 'Coerência cronológica das informações'),
  ('evidence_quality', 15, 'Qualidade das evidências apresentadas'),
  ('risk_signals', 10, 'Ausência de sinais de risco');

-- ── Required Documents ───────────────────────────────────────────
create table required_documents (
  id uuid primary key default uuid_generate_v4(),
  case_type case_type not null,
  name text not null,
  description text,
  required boolean not null default true,
  display_order integer not null default 0
);

insert into required_documents (case_type, name, description, required, display_order) values
  ('marriage', 'Certidão de Casamento', 'Cópia autenticada da certidão', true, 1),
  ('marriage', 'Passaporte Válido', 'Passaporte com validade mínima de 6 meses', true, 2),
  ('marriage', 'Fotos do Casal', 'Fotos ao longo do relacionamento', true, 3),
  ('marriage', 'Comprovante de Residência Conjunta', 'Contas e contratos com ambos os nomes', true, 4),
  ('marriage', 'Declaração de IR Conjunta', 'Declarações de IR em conjunto', false, 5),
  ('work_visa', 'Carta de Oferta de Emprego', 'Carta oficial da empresa patrocinadora', true, 1),
  ('work_visa', 'Diploma/Certificados', 'Diplomas e certificações acadêmicas', true, 2),
  ('work_visa', 'CV/Currículo', 'Currículo detalhado com histórico profissional', true, 3),
  ('work_visa', 'Comprovantes de Experiência', 'Cartas de referência de empregos anteriores', true, 4);

-- ── Updated At Trigger ───────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger cases_updated_at before update on cases
  for each row execute function update_updated_at();

create trigger profiles_updated_at before update on profiles
  for each row execute function update_updated_at();
