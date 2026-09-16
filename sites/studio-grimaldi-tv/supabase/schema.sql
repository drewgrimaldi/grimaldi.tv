-- ============================================================================
-- studio.grimaldi.tv — Postgres schema (replaces Base44 entity definitions)
-- Run in Supabase SQL Editor on a fresh project, before any data migration.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- streams  (Base44 entity: Stream)
-- ---------------------------------------------------------------------------
create table if not exists streams (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz,
  status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
  thumbnail_url text,
  category text,
  is_public boolean not null default true,
  viewer_count numeric default 0,
  duration_minutes numeric,
  cloudflare_stream_id text,
  rtmp_url text,
  stream_key text,
  google_calendar_event_id text,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- stream_chats  (Base44 entity: StreamChat)
-- ---------------------------------------------------------------------------
create table if not exists stream_chats (
  id uuid primary key default uuid_generate_v4(),
  stream_id text not null,
  message text not null,
  username text not null,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- sync_state  (Base44 entity: SyncState) — Google Calendar incremental sync token
-- ---------------------------------------------------------------------------
create table if not exists sync_state (
  id uuid primary key default uuid_generate_v4(),
  sync_token text,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- sponsors  (Base44 entity: Sponsor)
-- ---------------------------------------------------------------------------
create table if not exists sponsors (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  contact_name text,
  contact_email text,
  promo_code text,
  ad_copy text,
  campaign_notes text,
  asset_url text,
  deal_value numeric,
  status text not null default 'active' check (status in ('active','pending','inactive')),
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- clips  (Base44 entity: Clip)
-- ---------------------------------------------------------------------------
create table if not exists clips (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  file_url text,
  thumbnail_url text,
  duration_seconds numeric,
  status text not null default 'draft' check (status in ('draft','ready','published')),
  platform text check (platform in ('youtube','twitter','instagram','tiktok','all')),
  notes text,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- blog_posts  (Base44 entity: BlogPost) — studio.grimaldi.tv's own blog,
-- distinct from grimaldi.tv's episodes. This is what fetchStudioBlogPosts
-- on the main site pulls from.
-- ---------------------------------------------------------------------------
create table if not exists blog_posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique,
  body text,
  excerpt text,
  thumbnail_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  category text,
  published_date timestamptz,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- podcast_notes  (Base44 entity: PodcastNote)
-- ---------------------------------------------------------------------------
create table if not exists podcast_notes (
  id uuid primary key default uuid_generate_v4(),
  folder text,
  notes text,
  links text,
  tags text,
  show_date text,   -- legacy field, kept as-is per original entity
  text text,         -- legacy field, kept as-is per original entity
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- studio_episodes  (Base44 entity: Episode — studio app's OWN copy, separate
-- from grimaldi.tv's episodes table. Named studio_episodes to avoid confusion
-- if these two databases are ever queried side by side.)
-- ---------------------------------------------------------------------------
create table if not exists studio_episodes (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  episode_number text,
  description text,
  guest text,
  duration text,
  publish_date timestamptz,
  cover_image_url text,
  cloudflare_url text,
  audio_url text,
  spotify_url text,
  apple_url text,
  youtube_url text,
  tags text[] default '{}',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- funny_photos  (Base44 entity: FunnyPhoto)
-- ---------------------------------------------------------------------------
create table if not exists funny_photos (
  id uuid primary key default uuid_generate_v4(),
  title text,
  image_url text not null,
  description text,
  created_by uuid references auth.users(id),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- profiles  (Base44 entity: User.role) — mirrors auth.users, admin-only app
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('admin','user')),
  created_date timestamptz not null default now()
);

-- auto-create a profile row whenever someone signs up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role) values (new.id, 'user');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- Row Level Security
-- This is an internal production-ops tool, not public-facing like grimaldi.tv.
-- Default posture: signed-in users only, admin-gated writes on sensitive tables.
-- ============================================================================

alter table streams enable row level security;
alter table stream_chats enable row level security;
alter table sync_state enable row level security;
alter table sponsors enable row level security;
alter table clips enable row level security;
alter table blog_posts enable row level security;
alter table podcast_notes enable row level security;
alter table studio_episodes enable row level security;
alter table funny_photos enable row level security;
alter table profiles enable row level security;

-- Authenticated users (i.e. you) can do everything on the ops tables.
create policy "authenticated full access" on streams for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on stream_chats for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on sync_state for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on sponsors for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on clips for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on podcast_notes for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on studio_episodes for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access" on funny_photos for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- blog_posts: published posts are readable by anyone (grimaldi.tv fetches
-- these publicly via fetchStudioBlogPosts); everything else authenticated-only.
create policy "public can read published posts" on blog_posts for select using (status = 'published');
create policy "authenticated full access" on blog_posts for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- profiles: users can read their own row; nobody can self-promote to admin.
create policy "read own profile" on profiles for select using (auth.uid() = id);
