-- BeClose Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null unique,
  display_name text not null,
  avatar_url text,
  love_language text,
  shortcut_setup_complete boolean default false,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- Users can only read/update their own profile
create policy "profiles: own read" on profiles
  for select using (auth.uid() = user_id);

create policy "profiles: own update" on profiles
  for update using (auth.uid() = user_id);

-- Partners can read each other's profiles (via couples)
create policy "profiles: partner read" on profiles
  for select using (
    exists (
      select 1 from couples
      where (partner_a_id = profiles.id or partner_b_id = profiles.id)
        and (
          (partner_a_id = (select id from profiles where user_id = auth.uid()))
          or
          (partner_b_id = (select id from profiles where user_id = auth.uid()))
        )
    )
  );

-- Trigger: auto-create profile after signup
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into profiles (user_id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- COUPLES
-- ============================================================
create table if not exists couples (
  id uuid primary key default gen_random_uuid(),
  partner_a_id uuid references profiles(id) not null,
  partner_b_id uuid references profiles(id),
  invite_code text not null unique,
  paired_at timestamptz,
  anniversary_date date
);

alter table couples enable row level security;

create policy "couples: partners can read" on couples
  for select using (
    partner_a_id = (select id from profiles where user_id = auth.uid())
    or partner_b_id = (select id from profiles where user_id = auth.uid())
  );

create policy "couples: partner_a can insert" on couples
  for insert with check (
    partner_a_id = (select id from profiles where user_id = auth.uid())
  );

create policy "couples: partners can update" on couples
  for update using (
    partner_a_id = (select id from profiles where user_id = auth.uid())
    or partner_b_id = (select id from profiles where user_id = auth.uid())
  );

-- Allow anyone authenticated to read by invite_code (for joining)
create policy "couples: anyone can read by code" on couples
  for select using (auth.uid() is not null);

-- ============================================================
-- MOMENTS
-- ============================================================
create table if not exists moments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) not null,
  sender_id uuid references profiles(id) not null,
  feeling_id text not null,
  message_text text,
  sent_at timestamptz default now(),
  opened_at timestamptz
);

alter table moments enable row level security;

create policy "moments: couple members can read" on moments
  for select using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

create policy "moments: couple members can insert" on moments
  for insert with check (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
    and sender_id = (select id from profiles where user_id = auth.uid())
  );

create policy "moments: recipient can update opened_at" on moments
  for update using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- MESSAGES
-- ============================================================
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) not null,
  sender_id uuid references profiles(id) not null,
  content text not null,
  read_at timestamptz,
  created_at timestamptz default now()
);

alter table messages enable row level security;

create policy "messages: couple members can read" on messages
  for select using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

create policy "messages: couple members can insert" on messages
  for insert with check (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
    and sender_id = (select id from profiles where user_id = auth.uid())
  );

create policy "messages: couple members can update read_at" on messages
  for update using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- DATE PLANS
-- ============================================================
create table if not exists date_plans (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) not null,
  title text not null,
  description text,
  date_time timestamptz,
  location text,
  status text default 'planned',
  created_by uuid references profiles(id)
);

alter table date_plans enable row level security;

create policy "date_plans: couple members full access" on date_plans
  for all using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- SHARED GOALS
-- ============================================================
create table if not exists shared_goals (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) not null,
  title text not null,
  description text,
  target_date date,
  progress integer default 0,
  completed_at timestamptz,
  check (progress between 0 and 100)
);

alter table shared_goals enable row level security;

create policy "shared_goals: couple members full access" on shared_goals
  for all using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- MOOD CHECK-INS
-- ============================================================
create table if not exists mood_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  couple_id uuid references couples(id) not null,
  mood_score integer not null check (mood_score between 1 and 5),
  note text,
  created_at timestamptz default now()
);

alter table mood_checkins enable row level security;

create policy "mood_checkins: couple members can read" on mood_checkins
  for select using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

create policy "mood_checkins: own insert" on mood_checkins
  for insert with check (
    user_id = (select id from profiles where user_id = auth.uid())
    and couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- JOURNAL ENTRIES
-- ============================================================
create table if not exists journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  couple_id uuid references couples(id) not null,
  visibility text not null default 'private' check (visibility in ('private', 'shared')),
  title text,
  content text not null,
  created_at timestamptz default now()
);

alter table journal_entries enable row level security;

-- Private: only author can read
-- Shared: both partners can read
create policy "journal: author can read own" on journal_entries
  for select using (
    user_id = (select id from profiles where user_id = auth.uid())
  );

create policy "journal: partner can read shared" on journal_entries
  for select using (
    visibility = 'shared'
    and couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

create policy "journal: author can insert" on journal_entries
  for insert with check (
    user_id = (select id from profiles where user_id = auth.uid())
    and couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

create policy "journal: author can update/delete" on journal_entries
  for all using (
    user_id = (select id from profiles where user_id = auth.uid())
  );

-- ============================================================
-- MILESTONES
-- ============================================================
create table if not exists milestones (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) not null,
  title text not null,
  date date not null,
  type text,
  note text
);

alter table milestones enable row level security;

create policy "milestones: couple members full access" on milestones
  for all using (
    couple_id in (
      select id from couples
      where partner_a_id = (select id from profiles where user_id = auth.uid())
         or partner_b_id = (select id from profiles where user_id = auth.uid())
    )
  );

-- ============================================================
-- PUSH SUBSCRIPTIONS
-- ============================================================
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  subscription_json jsonb not null,
  created_at timestamptz default now()
);

alter table push_subscriptions enable row level security;

create policy "push_subscriptions: own full access" on push_subscriptions
  for all using (
    user_id = (select id from profiles where user_id = auth.uid())
  );

-- Allow service role to read all subscriptions (for Edge Function)
-- This is handled automatically by the service role key

-- ============================================================
-- REALTIME
-- ============================================================
-- Enable realtime for messages
alter publication supabase_realtime add table messages;
