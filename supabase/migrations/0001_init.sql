-- Reference schema for the hosted version. The current UI keeps records in the browser.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text, country text not null default 'NG', created_at timestamptz not null default now()
);
create table service_providers (id serial primary key, name text unique not null, country text not null);
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  provider_id int not null references service_providers,
  service_type text not null check (service_type in ('mobile_data','home_broadband','fixed_wireless','other')),
  created_at timestamptz not null default now()
);
create table incidents (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  user_id uuid not null references profiles on delete cascade,
  provider_id int references service_providers,
  title text not null,
  category text not null check (category in ('slow','none','dropped','interruption','latency','unstable','other')),
  occurred_at timestamptz not null, location text, description text, duration_min int check (duration_min >= 0),
  device text, connection text, is_draft boolean not null default true, created_at timestamptz not null default now()
);
create table measurements (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid references incidents on delete cascade, user_id uuid not null references profiles,
  source text not null check (source in ('browser_test','manual')),
  download_mbps numeric, upload_mbps numeric, latency_ms numeric, jitter_ms numeric, packet_loss_pct numeric,
  measured_at timestamptz not null default now()
);
create table evidence_records (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  user_id uuid not null references profiles on delete cascade,
  incident_id uuid references incidents on delete set null,
  file_name text not null, mime_type text, size_bytes bigint, sha256 char(64) not null,
  storage_path text, source text, created_at timestamptz not null default now()
);
create table complaint_cases (
  id uuid primary key default gen_random_uuid(), ref text unique not null,
  user_id uuid not null references profiles on delete cascade,
  provider_id int references service_providers, provider_reference text, description text,
  status text not null default 'draft' check (status in ('draft','submitted','awaiting_response','under_review','resolved','closed')),
  created_at timestamptz not null default now()
);
create table case_incidents (case_id uuid references complaint_cases on delete cascade, incident_id uuid references incidents on delete cascade, primary key (case_id, incident_id));
create table case_evidence (case_id uuid references complaint_cases on delete cascade, evidence_id uuid references evidence_records on delete cascade, primary key (case_id, evidence_id));
create table case_activities (id uuid primary key default gen_random_uuid(), case_id uuid not null references complaint_cases on delete cascade, note text not null, created_at timestamptz not null default now());
create table blockchain_transactions (id uuid primary key default gen_random_uuid(), evidence_id uuid not null references evidence_records on delete cascade, chain_id int not null, tx_hash text not null, created_at timestamptz not null default now());
create table verification_records (id uuid primary key default gen_random_uuid(), evidence_id uuid not null references evidence_records on delete cascade, result boolean not null, checked_at timestamptz not null default now());
create table shared_links (id uuid primary key default gen_random_uuid(), evidence_id uuid not null references evidence_records on delete cascade, token text unique not null, revoked_at timestamptz, created_at timestamptz not null default now());

create index on incidents (user_id, occurred_at desc);
create index on evidence_records (user_id, created_at desc);
create index on evidence_records (sha256);
create index on complaint_cases (user_id, status);

alter table profiles enable row level security;
alter table subscriptions enable row level security;
alter table incidents enable row level security;
alter table measurements enable row level security;
alter table evidence_records enable row level security;
alter table complaint_cases enable row level security;
alter table case_incidents enable row level security;
alter table case_evidence enable row level security;
alter table case_activities enable row level security;
alter table blockchain_transactions enable row level security;
alter table verification_records enable row level security;
alter table shared_links enable row level security;

create policy own_profile on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy own_subs on subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_incidents on incidents for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_measurements on measurements for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_evidence on evidence_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_cases on complaint_cases for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_case_incidents on case_incidents for all using (exists (select 1 from complaint_cases c where c.id = case_id and c.user_id = auth.uid()));
create policy own_case_evidence on case_evidence for all using (exists (select 1 from complaint_cases c where c.id = case_id and c.user_id = auth.uid()));
create policy own_case_activities on case_activities for all using (exists (select 1 from complaint_cases c where c.id = case_id and c.user_id = auth.uid()));
create policy own_txs on blockchain_transactions for all using (exists (select 1 from evidence_records e where e.id = evidence_id and e.user_id = auth.uid()));
create policy own_verifications on verification_records for all using (exists (select 1 from evidence_records e where e.id = evidence_id and e.user_id = auth.uid()));
create policy own_links on shared_links for all using (exists (select 1 from evidence_records e where e.id = evidence_id and e.user_id = auth.uid()));
