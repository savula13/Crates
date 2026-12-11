import { redirect } from 'next/navigation'

import { FollowButton, MixButton, PlaylistCard, SyncButton, TrackRecList } from '@/components/dashboard-controls'
import { LogoutButton } from '@/components/logout-button'
import { SpotifyLoginButton } from '@/components/spotify-login-button'
import { getSpotifyToken, spotifyFetch } from '@/lib/spotify'
import { createClient } from '@/lib/supabase/server'

type Profile = { id: string; display_name: string | null; avatar_url: string | null; is_demo: boolean }
type Playlist = {
  id: string
  owner_id: string
  name: string
  description: string | null
  image_url: string | null
  track_count: number
}

type PlaylistRec = {
  playlist_id: string
  name: string
  owner_name: string | null
  image_url: string | null
  track_count: number
  score: number
  shared_artists: string[]
  new_tracks: number
}
type TrackRec = {
  track_id: string
  name: string
  artist_names: string[]
  album_art: string | null
  because: string
  friends: string[]
  score: number
}

type FeedItem = {
  kind: 'new_playlist' | 'added_track' | 'mutual'
  actor: string | null
  playlist_name: string | null
  track_id: string | null
  track_name: string | null
  artist: string | null
  art: string | null
  happened_at: string | null
}

function ago(iso: string | null) {
  if (!iso) return 'mutual'
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 60) return `${mins}m`
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h`
  return `${Math.round(mins / 1440)}d`
}

function FeedRow({ item }: { item: FeedItem }) {
  const body =
    item.kind === 'new_playlist' ? (
      <>
        <span className="text-muted-foreground">made a new playlist</span>{' '}
        <span className="font-medium italic">{item.playlist_name}</span>
      </>
    ) : item.kind === 'added_track' ? (
      <>
        <span className="text-muted-foreground">added</span> <span className="font-medium">{item.track_name}</span>{' '}
        <span className="text-muted-foreground">to</span> <span className="italic">{item.playlist_name}</span>
      </>
    ) : (
      <>
        <span className="text-muted-foreground">both have</span> <span className="font-medium">{item.track_name}</span>
        {item.artist && <span className="text-muted-foreground"> · {item.artist}</span>}
      </>
    )
  const inner = (
    <div className="flex items-start gap-2.5 rounded-md p-2 text-xs leading-snug hover:bg-muted">
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded bg-muted text-sm">
        {item.art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.art} alt="" className="size-full object-cover" />
        ) : (
          (item.actor ?? '?').slice(0, 1)
        )}
      </div>
      <div className="min-w-0 flex-1">
        <span className="font-semibold">{item.actor}</span> {body}
      </div>
      <span className={`shrink-0 text-[10px] ${item.kind === 'mutual' ? 'text-[#1DB954]' : 'text-muted-foreground'}`}>
        {ago(item.happened_at)}
      </span>
    </div>
  )
  return item.track_id ? (
    <a href={`https://open.spotify.com/track/${item.track_id}`} target="_blank" rel="noreferrer">
      {inner}
    </a>
  ) : (
    inner
  )
}

export default async function Dashboard() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  if (!uid) redirect('/auth/login')

  const spotifyConnected = await getSpotifyToken().then(
    () => true,
    () => false
  )

  const [{ data: profiles }, { data: friendships }, { data: playlists }, { data: pool }] = await Promise.all([
    supabase.from('profiles').select('id, display_name, avatar_url, is_demo').order('display_name'),
    supabase.from('friendships').select('friend_id').eq('user_id', uid),
    supabase.from('playlists').select('id, owner_id, name, description, image_url, track_count').order('name'),
    supabase.from('shuffle_pool').select('playlist_id').eq('user_id', uid),
  ])

  // Taste boost from Spotify top artists (optional — Development Mode may restrict it).
  const topArtists = spotifyConnected
    ? await spotifyFetch<{ items: { id: string }[] }>('/me/top/artists?limit=20&time_range=medium_term').then(
        (r) => r.items.map((a) => a.id),
        () => [] as string[]
      )
    : []
  const [{ data: playlistRecs }, { data: trackRecs }] = await Promise.all([
    supabase.rpc('recommend_playlists', { top_artists: topArtists, max_results: 6 }),
    supabase.rpc('recommend_tracks', { top_artists: topArtists, max_results: 20 }),
  ])
  const { data: feedRows } = await supabase.rpc('friend_feed', { max_results: 10 })
  const feed = (feedRows as FeedItem[] | null) ?? []
  const pRecs = (playlistRecs as PlaylistRec[] | null) ?? []
  const tRecs = (trackRecs as TrackRec[] | null) ?? []

  const me = (profiles as Profile[] | null)?.find((p) => p.id === uid)
  const others = ((profiles as Profile[] | null) ?? []).filter((p) => p.id !== uid)
  const following = new Set((friendships ?? []).map((f) => f.friend_id))
  const inPool = new Set((pool ?? []).map((p) => p.playlist_id))
  const all = (playlists as Playlist[] | null) ?? []
  const mine = all.filter((p) => p.owner_id === uid)
  const friends = others.filter((p) => following.has(p.id))

  const renderGrid = (list: Playlist[]) => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((p) => (
        <PlaylistCard
          key={p.id}
          id={p.id}
          name={p.name}
          description={p.description}
          imageUrl={p.image_url}
          trackCount={p.track_count}
          inPool={inPool.has(p.id)}
        />
      ))}
    </div>
  )

  return (
    <div className="mx-auto flex min-h-svh max-w-6xl flex-col gap-8 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Crates</h1>
          <p className="text-sm text-muted-foreground">
            {me?.display_name ? `Hey ${me.display_name} — ` : ''}pick playlists from you and your friends, then
            shuffle them into one mix.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {spotifyConnected ? <SyncButton /> : <SpotifyLoginButton label="Connect Spotify" />}
          <LogoutButton />
        </div>
      </header>

      <section className="rounded-xl border p-4">
        <MixButton poolSize={inPool.size} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        <main className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-medium">Your playlists</h2>
            {mine.length ? (
              renderGrid(mine)
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing synced yet — hit “Sync from Spotify”.
              </p>
            )}
          </section>

          {(pRecs.length > 0 || tRecs.length > 0) && (
            <section className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4">
              <h2 className="text-lg font-medium">For you, from your friends</h2>

              {pRecs.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Playlists to add to your shuffle</h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {pRecs.map((r) => (
                      <PlaylistCard
                        key={r.playlist_id}
                        id={r.playlist_id}
                        name={`${r.name} · ${r.owner_name}`}
                        description={
                          `${r.score}% match` +
                          (r.shared_artists.length ? ` · you both like ${r.shared_artists.slice(0, 2).join(', ')}` : '') +
                          ` · ${r.new_tracks} new`
                        }
                        imageUrl={r.image_url}
                        trackCount={r.track_count}
                        inPool={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {tRecs.length > 0 && <TrackRecList recs={tRecs} />}
            </section>
          )}

          {friends.map((f) => {
            const theirs = all.filter((p) => p.owner_id === f.id)
            return (
              <section key={f.id} className="flex flex-col gap-3">
                <h2 className="text-lg font-medium">{f.display_name}&apos;s playlists</h2>
                {theirs.length ? (
                  renderGrid(theirs)
                ) : (
                  <p className="text-sm text-muted-foreground">No playlists synced yet.</p>
                )}
              </section>
            )
          })}
        </main>

        <aside className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Fresh in your circle</h2>
          {feed.length ? (
            <div className="-mx-2 flex flex-col">
              {feed.map((item, i) => (
                <FeedRow key={`${item.kind}-${item.track_id ?? item.playlist_name}-${i}`} item={item} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Follow friends to see what they’re adding.</p>
          )}

          <h2 className="mt-4 text-lg font-medium">Friends</h2>
          {others.length === 0 && <p className="text-sm text-muted-foreground">No one else here yet.</p>}
          {others.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border p-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold">
                  {p.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.avatar_url} alt="" className="size-full object-cover" />
                  ) : (
                    (p.display_name ?? '?').slice(0, 1)
                  )}
                </div>
                <span className="truncate text-sm">{p.display_name}</span>
              </div>
              <FollowButton friendId={p.id} following={following.has(p.id)} />
            </div>
          ))}
        </aside>
      </div>
    </div>
  )
}
