-- Run this in Supabase SQL Editor (Dashboard → SQL → New query)

create table if not exists live_state (
  channel_id text primary key,
  streamer_name text not null,
  video_id text not null,
  title text,
  thumbnail_url text,
  started_at timestamptz,
  notified_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists live_state_updated_at_idx on live_state (updated_at desc);

create table if not exists notification_log (
  id bigint generated always as identity primary key,
  channel_id text not null,
  streamer_name text not null,
  video_id text not null,
  title text,
  sent_at timestamptz not null default now()
);

-- Cron uses SUPABASE_ANON_KEY — must allow inserts
alter table live_state disable row level security;
alter table notification_log disable row level security;

drop policy if exists "cron_all_live_state" on live_state;
create policy "cron_all_live_state"
  on live_state
  for all
  to anon, authenticated, service_role
  using (true)
  with check (true);

drop policy if exists "cron_all_notification_log" on notification_log;
create policy "cron_all_notification_log"
  on notification_log
  for all
  to anon, authenticated, service_role
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Admin panel: monitor_admins, monitor_streamers, monitor_settings
-- Reads are public (the dashboard is public); writes require an admin user.
-- Admins are identified by email via Supabase Auth. Add yourself with:
--   insert into monitor_admins (email) values ('you@example.com');
-- ---------------------------------------------------------------------------

create table if not exists monitor_admins (
  email text primary key
);

-- RLS on with no policies: invisible to anon/authenticated, only monitor_is_admin() reads it.
alter table monitor_admins enable row level security;

create or replace function monitor_is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from monitor_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function monitor_is_admin() from public;
grant execute on function monitor_is_admin() to authenticated;

create table if not exists monitor_streamers (
  channel_id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

alter table monitor_streamers enable row level security;

drop policy if exists "monitor_streamers_read" on monitor_streamers;
create policy "monitor_streamers_read"
  on monitor_streamers for select
  to anon, authenticated
  using (true);

drop policy if exists "monitor_streamers_admin_write" on monitor_streamers;
create policy "monitor_streamers_admin_write"
  on monitor_streamers for all
  to authenticated
  using (monitor_is_admin())
  with check (monitor_is_admin());

-- Single-row settings table. The Discord webhook URL is a secret and stays in
-- the DISCORD_WEBHOOK_URL env var (this table is readable by anon).
create table if not exists monitor_settings (
  id int primary key default 1 check (id = 1),
  discord_enabled boolean not null default true,
  discord_mention_everyone boolean not null default true,
  discord_username text not null default 'Rage Share Stream',
  dashboard_url text not null default 'https://rage-live.vercel.app/',
  updated_at timestamptz not null default now()
);

insert into monitor_settings (id) values (1) on conflict (id) do nothing;

alter table monitor_settings enable row level security;

drop policy if exists "monitor_settings_read" on monitor_settings;
create policy "monitor_settings_read"
  on monitor_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "monitor_settings_admin_write" on monitor_settings;
create policy "monitor_settings_admin_write"
  on monitor_settings for all
  to authenticated
  using (monitor_is_admin())
  with check (monitor_is_admin());

-- ---------------------------------------------------------------------------
-- Admin panel: message template + dashboard display settings
-- ---------------------------------------------------------------------------
alter table monitor_settings
  add column if not exists discord_message text not null default '**{streamer}** is live on YouTube!',
  add column if not exists discord_embed_color text not null default '#FF0000',
  add column if not exists discord_footer text not null default 'Klik tombol di bawah untuk nonton stream, atau buka dashboard untuk lihat semua streamer RAGE yang sedang live.',
  add column if not exists hero_title text not null default 'RAGE Live Monitor',
  add column if not exists hero_highlight text not null default 'Live',
  add column if not exists hero_description text not null default 'Pusat pemantauan live streaming. Lihat siapa yang sedang on air dan tonton beberapa stream sekaligus.',
  add column if not exists show_roster boolean not null default true;
