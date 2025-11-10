-- SkillSwap Supabase schema (MVP)
-- Run in Supabase SQL editor.

-- Extensions
create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "uuid-ossp";

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avatar_url text,
  bio text,
  location_city text,
  location_lat numeric,
  location_lng numeric,
  timezone text,
  rating_avg numeric(3,2) default 0,
  rating_count int default 0,
  visibility text default 'public',
  created_at timestamptz default now()
);

-- Skills master
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  category text
);

-- Junction of profile skills
create table if not exists public.profile_skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  type text not null check (type in ('teach','learn')),
  level text check (level in ('beginner','intermediate','advanced')),
  unique(profile_id, skill_id, type)
);

-- Availability (simple blocks)
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  day_of_week int check (day_of_week between 0 and 6),
  start_time_utc time not null,
  end_time_utc time not null
);

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  responder_id uuid not null references public.profiles(id) on delete cascade,
  skill_focus_id uuid references public.skills(id),
  mode text not null default 'online' check (mode in ('online','in_person')),
  location_text text,
  start_at timestamptz,
  end_at timestamptz,
  status text not null default 'requested' check (status in ('requested','accepted','declined','completed','cancelled')),
  jitsi_room_url text,
  created_at timestamptz default now()
);
create index if not exists idx_bookings_participants on public.bookings (requester_id, responder_id);

-- Messages per booking
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);
create index if not exists idx_messages_booking on public.messages (booking_id, created_at desc);

-- Reviews after completion
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now(),
  unique (booking_id, reviewer_id)
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.profile_skills enable row level security;
alter table public.availability enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;

-- Profiles policies
create policy if not exists profiles_select_public on public.profiles
  for select using (visibility = 'public' or auth.uid() = id);
create policy if not exists profiles_insert_self on public.profiles
  for insert with check (auth.uid() = id);
create policy if not exists profiles_update_self on public.profiles
  for update using (auth.uid() = id);

-- Profile skills policies
create policy if not exists profile_skills_select_public on public.profile_skills
  for select using (true);
create policy if not exists profile_skills_write_self on public.profile_skills
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Availability policies
create policy if not exists availability_select_public on public.availability
  for select using (true);
create policy if not exists availability_write_self on public.availability
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Bookings policies (participants only)
create policy if not exists bookings_select_participants on public.bookings
  for select using (auth.uid() in (requester_id, responder_id));
create policy if not exists bookings_insert_requester on public.bookings
  for insert with check (auth.uid() = requester_id);
create policy if not exists bookings_update_participants on public.bookings
  for update using (auth.uid() in (requester_id, responder_id));

-- Messages policies (participants only)
create policy if not exists messages_select_participants on public.messages
  for select using (auth.uid() in (
    select requester_id from public.bookings b where b.id = messages.booking_id
  ) or auth.uid() in (
    select responder_id from public.bookings b where b.id = messages.booking_id
  ));
create policy if not exists messages_insert_sender_is_participant on public.messages
  for insert with check (
    sender_id = auth.uid() and (
      auth.uid() in (select requester_id from public.bookings b where b.id = messages.booking_id)
      or auth.uid() in (select responder_id from public.bookings b where b.id = messages.booking_id)
    )
  );

-- Reviews policies (participants only)
create policy if not exists reviews_select_public on public.reviews
  for select using (true);
create policy if not exists reviews_insert_participants on public.reviews
  for insert with check (
    reviewer_id = auth.uid() and auth.uid() in (
      select requester_id from public.bookings b where b.id = reviews.booking_id
    ) or reviewer_id = auth.uid() and auth.uid() in (
      select responder_id from public.bookings b where b.id = reviews.booking_id
    )
  );

-- Helper: create profile row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
