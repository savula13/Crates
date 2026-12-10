-- Playlist Shuffle MVP schema. Paste into Supabase SQL Editor and run once.

-- Profiles: one per app user. No FK to auth.users so demo (fake) friends can exist.
create table if not exists public.profiles (
  id uuid primary key,
  spotify_id text unique,
  display_name text,
  avatar_url text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Spotify OAuth token captured at login (Supabase does not persist provider tokens).
create table if not exists public.spotify_tokens (
  user_id uuid primary key references auth.users on delete cascade,
  access_token text not null,
  refresh_token text,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

-- One-way "follow": user_id sees friend_id's playlists.
create table if not exists public.friendships (
  user_id uuid not null references public.profiles on delete cascade,
  friend_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles on delete cascade,
  spotify_id text not null,
  name text not null,
  description text,
  image_url text,
  track_count int not null default 0,
  synced_at timestamptz not null default now(),
  unique (owner_id, spotify_id)
);

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists on delete cascade,
  track_id text not null,              -- Spotify track id
  name text not null,
  artist_ids text[] not null default '{}',
  artist_names text[] not null default '{}',
  album_art text,
  position int,
  primary key (playlist_id, track_id)
);
create index if not exists playlist_tracks_track_idx on public.playlist_tracks (track_id);

-- Playlists (own or friends') the user has selected for the shuffle.
create table if not exists public.shuffle_pool (
  user_id uuid not null references public.profiles on delete cascade,
  playlist_id uuid not null references public.playlists on delete cascade,
  primary key (user_id, playlist_id)
);

-- Visibility helper: me, or someone I follow.
create or replace function public.can_view(owner uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select owner = (select auth.uid())
      or exists (select 1 from public.friendships f
                 where f.user_id = (select auth.uid()) and f.friend_id = owner);
$$;

-- Row Level Security
alter table public.profiles        enable row level security;
alter table public.spotify_tokens  enable row level security;
alter table public.friendships     enable row level security;
alter table public.playlists       enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.shuffle_pool    enable row level security;

create policy "profiles readable by signed-in users" on public.profiles
  for select to authenticated using (true);
create policy "insert own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()));

create policy "own token" on public.spotify_tokens
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own friendships" on public.friendships
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "view own or friends' playlists" on public.playlists
  for select to authenticated using (public.can_view(owner_id));
create policy "write own playlists" on public.playlists
  for all to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "view tracks of visible playlists" on public.playlist_tracks
  for select to authenticated using (
    exists (select 1 from public.playlists p
            where p.id = playlist_id and public.can_view(p.owner_id)));
create policy "write tracks of own playlists" on public.playlist_tracks
  for all to authenticated using (
    exists (select 1 from public.playlists p
            where p.id = playlist_id and p.owner_id = (select auth.uid())))
  with check (
    exists (select 1 from public.playlists p
            where p.id = playlist_id and p.owner_id = (select auth.uid())));

create policy "own shuffle pool" on public.shuffle_pool
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Expose tables to the Data API for signed-in users (RLS still applies).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.can_view(uuid) to authenticated;
