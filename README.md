# Crates

Dig through your friends' playlists, shuffle them with yours, and find songs you'll love.

- **Log in with Spotify** (Supabase Auth, Spotify OAuth provider)
- **Shuffle across playlists** — pick any of your playlists and your friends', get one shuffled mix saved to Spotify, with an embedded player
- **Friends** — follow other Crates users and browse their playlists
- **Fresh in your circle** — new playlists your friends made, songs they just added, and songs multiple friends share
- **Recommendations** — friend playlists and songs scored against your taste, computed in Postgres

## Stack

Next.js (Supabase Library Next.js starter + password-based auth block), shadcn/ui, Supabase Auth + Postgres + Row Level Security, Spotify Web API.

Recommendations are plain SQL functions (`recommend_playlists`, `recommend_tracks`) that run with RLS, so they only see playlists from people you follow.

## Run locally

1. Create a Supabase project. In the SQL Editor run, in order: `web/supabase/schema.sql`, `seed.sql` (demo friends), `recommendations.sql`, `feed.sql`.
2. Create a Spotify app with redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`; enable the Spotify provider in Supabase Auth with its client ID/secret.
3. In `web/.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
4. `cd web && npm install && npm run dev` → http://localhost:3000
