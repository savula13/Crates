-- Demo friends with playlists of real Spotify tracks (so they work in shuffle mixes).
-- Run AFTER schema.sql. Safe to re-run. Re-run after your first Spotify login so
-- your profile gets auto-friended with the demo users.

insert into public.profiles (id, spotify_id, display_name, avatar_url, is_demo) values
  ('00000000-0000-4000-a000-000000000001', 'demo_maya',   'Maya Chen',    null, true),
  ('00000000-0000-4000-a000-000000000002', 'demo_jordan', 'Jordan Rivera', null, true)
on conflict (id) do nothing;

insert into public.playlists (id, owner_id, spotify_id, name, description) values
  ('00000000-0000-4000-b000-000000000101', '00000000-0000-4000-a000-000000000001', 'demo-late-night',  'Late Night Drive',     'neon lights, empty roads'),
  ('00000000-0000-4000-b000-000000000102', '00000000-0000-4000-a000-000000000001', 'demo-throwbacks',  'Throwback Bangers',    'certified classics'),
  ('00000000-0000-4000-b000-000000000103', '00000000-0000-4000-a000-000000000001', 'demo-main-char',   'Main Character Energy','walking like it''s a music video'),
  ('00000000-0000-4000-b000-000000000201', '00000000-0000-4000-a000-000000000002', 'demo-gym',         'Gym Hype',             'one more set'),
  ('00000000-0000-4000-b000-000000000202', '00000000-0000-4000-a000-000000000002', 'demo-sunday',      'Sunday Reset',         'slow mornings')
on conflict (id) do nothing;

with t(pl, pos, track_id, name, artist_ids, artist_names) as (values
  -- Maya: Late Night Drive
  ('101', 1, '0VjIjW4GlUZAMYd2vXMi3b', 'Blinding Lights',   array['1Xyo4u8uXC1ZmMpatF05PJ'], array['The Weeknd']),
  ('101', 2, '7MXVkk9YMctZqd1Srtv4MB', 'Starboy',           array['1Xyo4u8uXC1ZmMpatF05PJ','4tZwfgrHOc3mvqYlEYSvVi'], array['The Weeknd','Daft Punk']),
  ('101', 3, '0wXuerDYiBnERgIpbb3JBR', 'Redbone',           array['73sIBHcqh3Z3NyqHKZ7FOL'], array['Childish Gambino']),
  ('101', 4, '5FVd6KXrgO9B3JPmC8OPst', 'Do I Wanna Know?',  array['7Ln80lUS6He07XvHI8qqHH'], array['Arctic Monkeys']),
  ('101', 5, '02MWAaffLxlfxAUY7c5dvx', 'Heat Waves',        array['4yvcSjfu4PC0CYQyLy4wSq'], array['Glass Animals']),
  ('101', 6, '0ofHAoxe9vBkTCp2UQIavz', 'Dreams',            array['08GQAI4eElDnROBrJRGE0X'], array['Fleetwood Mac']),
  -- Maya: Throwback Bangers
  ('102', 1, '3n3Ppam7vgaVa1iaRUc9Lp', 'Mr. Brightside',          array['0C0XlULifJtAgn6ZNCW2eu'], array['The Killers']),
  ('102', 2, '5ghIJDpPoe3CfHMGu71E6T', 'Smells Like Teen Spirit', array['6olE6TJLqED3rqDCT0FyPh'], array['Nirvana']),
  ('102', 3, '40riOy7x9W7GXjyGp4pjAv', 'Hotel California',        array['0ECwFtbIWEVNwjlrfc6xoL'], array['Eagles']),
  ('102', 4, '2374M0fQpWi3dLnB54qaLX', 'Africa',                  array['0PFtn5NtBbbUNbU9EAmIWF'], array['TOTO']),
  ('102', 5, '5ChkMS8OtdzJeqyybCc9R5', 'Billie Jean',             array['3fMbdgg4jU18AjLCKBhRSm'], array['Michael Jackson']),
  ('102', 6, '2WfaOiMkCvy7F5fcp2zZ8L', 'Take On Me',              array['2jzc5TC5TVFLXQlBNiIUzE'], array['a-ha']),
  ('102', 7, '0ofHAoxe9vBkTCp2UQIavz', 'Dreams',                  array['08GQAI4eElDnROBrJRGE0X'], array['Fleetwood Mac']),
  -- Maya: Main Character Energy
  ('103', 1, '4LRPiXqCikLlN15c3yImP7', 'As It Was',     array['6KImCVD70vtIoJWnq6nGn3'], array['Harry Styles']),
  ('103', 2, '1BxfuPKGuaTgP7aM0Bbdwr', 'Cruel Summer',  array['06HL4z0CvFAxyc27GXpf02'], array['Taylor Swift']),
  ('103', 3, '0V3wPSX9ygBnCm8psDIegu', 'Anti-Hero',     array['06HL4z0CvFAxyc27GXpf02'], array['Taylor Swift']),
  ('103', 4, '39LLxExYz6ewLAcYrzQQyP', 'Levitating',    array['6M2wZ9GZgrQXHCFfjv46we'], array['Dua Lipa']),
  ('103', 5, '2Fxmhks0bxGSBdJ92vM42m', 'bad guy',       array['6qqNVTkY8uBg9cP3Jd7DAH'], array['Billie Eilish']),
  ('103', 6, '1mea3bSkSGXuIRvnydlB5b', 'Viva La Vida',  array['4gzpq5DPGxSnKTe4SA8HAU'], array['Coldplay']),
  ('103', 7, '7qiZfU4dY1lWllzX7mPBI3', 'Shape of You',  array['6eUKZXaKkcviH0Ku9w2n3V'], array['Ed Sheeran']),
  -- Jordan: Gym Hype
  ('201', 1, '7KXjTSCq5nL1LoYtL7XAwS', 'HUMBLE.',     array['2YZyLoL8N0Wb9xBt1NhZWg'], array['Kendrick Lamar']),
  ('201', 2, '6DCZcSspjsKoFjzjrWoCdn', 'God''s Plan', array['3TVXtAsR1Inumwj472S9r4'], array['Drake']),
  ('201', 3, '1zi7xx7UVEFkmKfv06H8x0', 'One Dance',   array['3TVXtAsR1Inumwj472S9r4'], array['Drake']),
  ('201', 4, '3KkXRkHbMCARz0aVfEt68P', 'Sunflower',   array['246dkjvS1zLTtiykXe5h60','1zNqQNIdeOUZHb8zbZRFMX'], array['Post Malone','Swae Lee']),
  ('201', 5, '32OlwWuMpZ6b0aN2RZOeMS', 'Uptown Funk', array['3hv9jJF3adDNsBSIQDqcjp','0du5cEVh5yTK9QJze8zA0C'], array['Mark Ronson','Bruno Mars']),
  ('201', 6, '0VjIjW4GlUZAMYd2vXMi3b', 'Blinding Lights', array['1Xyo4u8uXC1ZmMpatF05PJ'], array['The Weeknd']),
  -- Jordan: Sunday Reset
  ('202', 1, '0ofHAoxe9vBkTCp2UQIavz', 'Dreams',       array['08GQAI4eElDnROBrJRGE0X'], array['Fleetwood Mac']),
  ('202', 2, '02MWAaffLxlfxAUY7c5dvx', 'Heat Waves',   array['4yvcSjfu4PC0CYQyLy4wSq'], array['Glass Animals']),
  ('202', 3, '1mea3bSkSGXuIRvnydlB5b', 'Viva La Vida', array['4gzpq5DPGxSnKTe4SA8HAU'], array['Coldplay']),
  ('202', 4, '0wXuerDYiBnERgIpbb3JBR', 'Redbone',      array['73sIBHcqh3Z3NyqHKZ7FOL'], array['Childish Gambino']),
  ('202', 5, '4LRPiXqCikLlN15c3yImP7', 'As It Was',    array['6KImCVD70vtIoJWnq6nGn3'], array['Harry Styles'])
)
insert into public.playlist_tracks (playlist_id, track_id, name, artist_ids, artist_names, position)
select ('00000000-0000-4000-b000-000000000' || pl)::uuid, track_id, name, artist_ids, artist_names, pos
from t
on conflict (playlist_id, track_id) do nothing;

update public.playlists p
set track_count = (select count(*) from public.playlist_tracks t where t.playlist_id = p.id)
where p.owner_id in ('00000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002');

-- Auto-friend every real user with Maya (Jordan stays un-friended so the
-- "add friend" flow has someone to add during the demo).
insert into public.friendships (user_id, friend_id)
select p.id, '00000000-0000-4000-a000-000000000001'
from public.profiles p
where not p.is_demo
on conflict do nothing;
