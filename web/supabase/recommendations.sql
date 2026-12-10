-- Recommendations, computed in Postgres. Paste into SQL Editor and run.
-- SECURITY INVOKER (default): RLS applies, so candidates are only playlists from
-- people the caller follows. Taste = artists in the caller's synced playlists,
-- plus optional Spotify top artists passed in from the app.

create or replace function public.recommend_playlists(
  top_artists text[] default '{}',
  max_results int default 6
)
returns table (
  playlist_id uuid, name text, owner_name text, image_url text, track_count int,
  score int, shared_artists text[], new_tracks int
)
language sql stable set search_path = '' as $$
  with my_tracks as (
    select distinct t.track_id, t.artist_ids
    from public.playlist_tracks t
    join public.playlists p on p.id = t.playlist_id
    where p.owner_id = (select auth.uid())
  ),
  my_artists as (
    select a as artist_id from my_tracks, unnest(my_tracks.artist_ids) as a
    union
    select unnest(top_artists)
  ),
  candidate as (
    select p.id, p.name, p.owner_id, p.image_url, p.track_count
    from public.playlists p
    where p.owner_id <> (select auth.uid())
      and not exists (select 1 from public.shuffle_pool s
                      where s.user_id = (select auth.uid()) and s.playlist_id = p.id)
  ),
  per_track as (
    select c.id as pid, t.track_id,
      exists (select 1 from my_tracks m where m.track_id = t.track_id) as owned,
      array(select x.aname from unnest(t.artist_ids, t.artist_names) as x(aid, aname)
            where x.aid in (select artist_id from my_artists)) as matched
    from candidate c
    join public.playlist_tracks t on t.playlist_id = c.id
  ),
  agg as (
    select pid,
      count(*) as n,
      count(*) filter (where cardinality(matched) > 0) as n_match,
      count(*) filter (where not owned) as n_new
    from per_track group by pid
  ),
  shared as (
    select pid, array_agg(distinct a) as artists
    from per_track, unnest(per_track.matched) as a
    group by pid
  )
  select c.id, c.name, pr.display_name, c.image_url, c.track_count,
    round(100 * (0.7 * ag.n_match::numeric / ag.n + 0.3 * ag.n_new::numeric / ag.n))::int as score,
    coalesce(s.artists, '{}'), ag.n_new::int
  from candidate c
  join agg ag on ag.pid = c.id
  join public.profiles pr on pr.id = c.owner_id
  left join shared s on s.pid = c.id
  order by score desc, c.name
  limit max_results;
$$;

create or replace function public.recommend_tracks(
  top_artists text[] default '{}',
  max_results int default 20
)
returns table (
  track_id text, name text, artist_names text[], album_art text,
  because text, friends text[], score int
)
language sql stable set search_path = '' as $$
  with my_tracks as (
    select distinct t.track_id, t.artist_ids
    from public.playlist_tracks t
    join public.playlists p on p.id = t.playlist_id
    where p.owner_id = (select auth.uid())
  ),
  my_artists as (
    select a as artist_id from my_tracks, unnest(my_tracks.artist_ids) as a
    union
    select unnest(top_artists)
  ),
  friend_rows as (
    select t.track_id, t.name, t.artist_ids, t.artist_names, t.album_art, pr.display_name as friend
    from public.playlist_tracks t
    join public.playlists p on p.id = t.playlist_id
    join public.profiles pr on pr.id = p.owner_id
    where p.owner_id <> (select auth.uid())
      and not exists (select 1 from my_tracks m where m.track_id = t.track_id)
  ),
  tracks as (
    select distinct on (track_id) track_id, name, artist_ids, artist_names, album_art
    from friend_rows order by track_id, album_art nulls last
  ),
  who as (
    select track_id, array_agg(distinct friend) as friends, count(*) as appearances
    from friend_rows group by track_id
  ),
  scored as (
    select tr.*, w.friends, w.appearances,
      array(select x.aname from unnest(tr.artist_ids, tr.artist_names) as x(aid, aname)
            where x.aid in (select artist_id from my_artists)) as matched
    from tracks tr join who w using (track_id)
  )
  select s.track_id, s.name, s.artist_names, s.album_art,
    case when cardinality(s.matched) > 0 then 'Because you like ' || s.matched[1]
         when s.appearances > 1 then 'On ' || s.appearances || ' of your friends'' playlists'
         else 'From ' || s.friends[1] || '''s playlists' end,
    s.friends,
    (3 * cardinality(s.matched) + 2 * cardinality(s.friends) + s.appearances)::int as score
  from scored s
  order by score desc, s.name
  limit max_results;
$$;

grant execute on function public.recommend_playlists(text[], int) to authenticated;
grant execute on function public.recommend_tracks(text[], int) to authenticated;
