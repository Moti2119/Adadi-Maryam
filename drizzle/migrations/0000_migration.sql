create type public.app_role as enum ('admin', 'staff');
create type public.registration_status as enum ('PENDING', 'APPROVED', 'REJECTED');
create type public.payment_status as enum ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create table public.events (
  id text primary key,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  departure_time text not null,
  departure_location text not null,
  return_info text not null,
  transport_fee integer not null,
  other_fees integer not null default 0,
  currency text not null default 'ETB',
  capacity integer,
  registration_deadline timestamptz,
  status text not null default 'open' check (status in ('draft','open','closed','completed')),
  updated_at timestamptz not null default now()
);
grant select on public.events to anon, authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "Anyone reads events" on public.events for select to anon, authenticated using (true);

insert into public.events (id, title, description, starts_at, departure_time, departure_location, return_info, transport_fee, capacity, registration_deadline, status)
values ('adadi-maryam-2026', 'Pilgrimage to Adadi Maryam', 'Gibi Gubae student excursion to the rock-hewn church of Adadi Maryam.', '2026-12-12T03:00:00+03:00', '3:00 AM', 'AUWC Campus', 'Back on campus Sunday, 13 December', 999, null, '2026-12-11T18:00:00+03:00', 'open');

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id),
  reference text not null unique,
  access_hash text not null,
  request_id uuid not null unique,
  full_name text not null check (char_length(full_name) between 3 and 100),
  phone text not null check (phone ~ '^\+251[79][0-9]{8}$'),
  department text not null check (char_length(department) between 2 and 80),
  year_of_study text not null,
  proof_path text not null,
  status public.registration_status not null default 'PENDING',
  payment_status public.payment_status not null default 'PENDING_VERIFICATION',
  submitted_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid,
  rejection_reason text,
  unique (event_id, phone)
);
grant all on public.registrations to service_role;
grant select on public.registrations to authenticated;
alter table public.registrations enable row level security;
create policy "Admins read registrations" on public.registrations for select to authenticated
  using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'staff'));

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.registrations(id),
  ticket_number text not null unique,
  qr_token_hash text not null unique,
  issued_at timestamptz not null default now(),
  status text not null default 'valid' check (status in ('valid','used','revoked'))
);
grant all on public.tickets to service_role;
grant select on public.tickets to authenticated;
alter table public.tickets enable row level security;
create policy "Admins read tickets" on public.tickets for select to authenticated
  using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'staff'));

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor text not null,
  action text not null,
  target text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
grant all on public.audit_logs to service_role;
grant select on public.audit_logs to authenticated;
alter table public.audit_logs enable row level security;
create policy "Admins read audit" on public.audit_logs for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.rate_limits (
  id bigint generated always as identity primary key,
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);
create index rate_limits_lookup on public.rate_limits (bucket, key_hash, created_at);
grant all on public.rate_limits to service_role;
alter table public.rate_limits enable row level security;

create index registrations_event_status on public.registrations (event_id, status, submitted_at desc);