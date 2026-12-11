-- "Fresh in your circle" feed. Paste into SQL Editor and run (after schema/seed). Safe to re-run.

-- When a playlist first showed up in Crates (upserts on re-sync don't touch it).
alter table public.playlists add column if not exists created_at timestamptz not null default now();
-- When the song was added to the playlist on Spotify (from the playlist items' added_at).
alter table public.playlist_tracks add column if not exists added_at timestamptz;
create index if not exists playlist_tracks_added_idx on public.playlist_tracks (added_at desc);

-- Feed of: new playlists, recently added songs, and songs 2+ friends share.
-- SECURITY INVOKER: RLS limits it to people the caller follows.
create or replace function public.friend_feed(max_results int default 12)
returns table (
  kind text, actor text, playlist_name text, track_id text, track_name text,
  artist text, art text, happened_at timestamptz
)
language sql stable set search_path = '' as $$
  (
    select 'new_playlist', pr.display_name, p.name, null::text, null::text, null::text, p.image_url, p.created_at
    from public.playlists p
    join public.profiles pr on pr.id = p.owner_id
    where p.owner_id <> (select auth.uid()) and p.created_at > now() - interval '14 days'
  )
  union all
  (
    select 'added_track', pr.display_name, p.name, t.track_id, t.name, t.artist_names[1],
      coalesce(t.album_art, p.image_url), t.added_at
    from public.playlist_tracks t
    join public.playlists p on p.id = t.playlist_id
    join public.profiles pr on pr.id = p.owner_id
    where p.owner_id <> (select auth.uid()) and t.added_at > now() - interval '30 days'
    order by t.added_at desc
    limit 40
  )
  union all
  (
    select 'mutual', string_agg(distinct pr.display_name, ' + '), null, t.track_id, min(t.name),
      min(t.artist_names[1]), min(t.album_art), null::timestamptz
    from public.playlist_tracks t
    join public.playlists p on p.id = t.playlist_id
    join public.profiles pr on pr.id = p.owner_id
    where p.owner_id <> (select auth.uid())
    group by t.track_id
    having count(distinct p.owner_id) >= 2
    limit 3
  )
  order by 8 desc nulls last
  limit max_results;
$$;

grant execute on function public.friend_feed(int) to authenticated;

-- Demo data: make the fake friends look active (relative to now, so re-run before demoing).
update public.playlists set created_at = now() - interval '2 hours'
  where id = '00000000-0000-4000-b000-000000000101';                       -- Maya: Late Night Drive
update public.playlists set created_at = now() - interval '20 days'
  where id in ('00000000-0000-4000-b000-000000000102', '00000000-0000-4000-b000-000000000103',
               '00000000-0000-4000-b000-000000000201');
update public.playlists set created_at = now() - interval '3 days'
  where id = '00000000-0000-4000-b000-000000000202';                       -- Jordan: Sunday Reset
update public.playlist_tracks
  set added_at = now() - (position * interval '7 hours') - interval '1 hour'
  where playlist_id in ('00000000-0000-4000-b000-000000000102', '00000000-0000-4000-b000-000000000201',
                        '00000000-0000-4000-b000-000000000202')
    and position <= 3;
update public.playlist_tracks set added_at = now() - interval '40 days'
  where playlist_id in ('00000000-0000-4000-b000-000000000101', '00000000-0000-4000-b000-000000000102',
                        '00000000-0000-4000-b000-000000000103', '00000000-0000-4000-b000-000000000201',
                        '00000000-0000-4000-b000-000000000202')
    and (playlist_id in ('00000000-0000-4000-b000-000000000101', '00000000-0000-4000-b000-000000000103')
         or position > 3);
