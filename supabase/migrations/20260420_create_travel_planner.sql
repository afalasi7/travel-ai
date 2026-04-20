create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  destination_summary text not null default '',
  starts_on date,
  ends_on date,
  itinerary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index trips_user_id_idx on public.trips (user_id, updated_at desc);
create index chat_messages_trip_id_idx on public.chat_messages (trip_id, created_at asc);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.chat_messages enable row level security;

create policy "profiles owner select" on public.profiles
for select using (auth.uid() = id);

create policy "profiles owner update" on public.profiles
for update using (auth.uid() = id);

create policy "trips owner all" on public.trips
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chat via owned trip" on public.chat_messages
for all using (
  exists (
    select 1 from public.trips
    where trips.id = chat_messages.trip_id
      and trips.user_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.trips
    where trips.id = chat_messages.trip_id
      and trips.user_id = auth.uid()
  )
);
