'use server'

import { revalidatePath } from 'next/cache'

import { spotifyFetch } from '@/lib/spotify'
import { createClient } from '@/lib/supabase/server'

const MAX_PLAYLISTS = 20
const MAX_TRACKS_PER_PLAYLIST = 100

type SpotifyImage = { url: string }
type SpotifyTrack = {
  id: string | null
  type?: string
  name: string
  artists: { id: string; name: string }[]
  album?: { images?: SpotifyImage[] }
}
type SpotifyPlaylist = { id: string; name: string; description?: string; images?: SpotifyImage[] | null }

async function requireUserId() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const uid = data?.claims?.sub
  if (!uid) throw new Error('Not signed in')
  return { supabase, uid }
}

/** Try Spotify endpoints in order (newer `/items` first, legacy `/tracks` as fallback). */
async function spotifyFirstOk<T>(paths: string[], init?: RequestInit): Promise<T> {
  let lastErr: unknown
  for (const p of paths) {
    try {
      return await spotifyFetch<T>(p, init)
    } catch (e) {
      lastErr = e
      if (!(e instanceof Error) || !/Spotify (404|405)/.test(e.message)) throw e
    }
  }
  throw lastErr
}

export async function syncPlaylists() {
  const { supabase, uid } = await requireUserId()

  const page = await spotifyFetch<{ items: SpotifyPlaylist[] }>(`/me/playlists?limit=${MAX_PLAYLISTS}`)
  let synced = 0
  const skipped: string[] = []

  for (const pl of page.items.filter(Boolean)) {
    let items: { track?: SpotifyTrack | null; item?: SpotifyTrack | null; added_at?: string | null }[]
    try {
      const res = await spotifyFirstOk<{ items: typeof items }>([
        `/playlists/${pl.id}/items?limit=${MAX_TRACKS_PER_PLAYLIST}`,
        `/playlists/${pl.id}/tracks?limit=${MAX_TRACKS_PER_PLAYLIST}`,
      ])
      items = res.items
    } catch {
      skipped.push(pl.name) // e.g. playlists Spotify won't expose in Development Mode
      continue
    }

    const seen = new Set<string>()
    const tracks = items
      .map((it) => ({ t: it.track ?? it.item, added_at: it.added_at ?? null }))
      .filter((x): x is { t: SpotifyTrack; added_at: string | null } => !!x.t?.id && (x.t.type ?? 'track') === 'track')
      .filter(({ t }) => !seen.has(t.id!) && seen.add(t.id!))
      .map(({ t, added_at }, i) => ({
        added_at,
        track_id: t.id!,
        name: t.name,
        artist_ids: t.artists.map((a) => a.id).filter(Boolean),
        artist_names: t.artists.map((a) => a.name),
        album_art: t.album?.images?.at(-1)?.url ?? null,
        position: i,
      }))

    const { data: row, error } = await supabase
      .from('playlists')
      .upsert(
        {
          owner_id: uid,
          spotify_id: pl.id,
          name: pl.name,
          description: pl.description ?? null,
          image_url: pl.images?.[0]?.url ?? null,
          track_count: tracks.length,
          synced_at: new Date().toISOString(),
        },
        { onConflict: 'owner_id,spotify_id' }
      )
      .select('id')
      .single()
    if (error || !row) throw new Error(`Saving playlist failed: ${error?.message}`)

    await supabase.from('playlist_tracks').delete().eq('playlist_id', row.id)
    if (tracks.length) {
      const { error: tErr } = await supabase
        .from('playlist_tracks')
        .insert(tracks.map((t) => ({ ...t, playlist_id: row.id })))
      if (tErr) throw new Error(`Saving tracks failed: ${tErr.message}`)
    }
    synced++
  }

  revalidatePath('/protected')
  return { synced, skipped }
}

export async function toggleShuffle(playlistId: string, include: boolean) {
  const { supabase, uid } = await requireUserId()
  const { error } = include
    ? await supabase.from('shuffle_pool').upsert({ user_id: uid, playlist_id: playlistId })
    : await supabase.from('shuffle_pool').delete().eq('user_id', uid).eq('playlist_id', playlistId)
  if (error) throw new Error(error.message)
  revalidatePath('/protected')
}

export async function createShuffleMix() {
  const { supabase, uid } = await requireUserId()

  const { data: pool } = await supabase.from('shuffle_pool').select('playlist_id').eq('user_id', uid)
  const ids = (pool ?? []).map((p) => p.playlist_id)
  if (!ids.length) throw new Error('Pick at least one playlist for the shuffle first.')

  const { data: rows, error } = await supabase
    .from('playlist_tracks')
    .select('track_id')
    .in('playlist_id', ids)
  if (error) throw new Error(error.message)

  const uris = [...new Set((rows ?? []).map((r) => r.track_id))].map((id) => `spotify:track:${id}`)
  for (let i = uris.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[uris[i], uris[j]] = [uris[j], uris[i]]
  }

  return createSpotifyPlaylist(`Shuffle Mix · ${stamp()}`, `Shuffled from ${ids.length} playlists`, uris)
}

/** Save recommended tracks as a new Spotify playlist. */
export async function saveRecommendations(trackIds: string[]) {
  if (!trackIds.length) throw new Error('No recommendations to save.')
  return createSpotifyPlaylist(
    `Friend Picks · ${stamp()}`,
    'Songs from friends’ playlists picked for you',
    trackIds.map((id) => `spotify:track:${id}`)
  )
}

const stamp = () =>
  new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

async function createSpotifyPlaylist(name: string, description: string, uris: string[]) {
  const { supabase, uid } = await requireUserId()
  const { data: me } = await supabase.from('profiles').select('spotify_id').eq('id', uid).single()
  const created = await spotifyFirstOk<{ id: string; external_urls: { spotify: string } }>(
    ['/me/playlists', `/users/${me?.spotify_id}/playlists`],
    // public so the Spotify embed player can render it on our page
    { method: 'POST', body: JSON.stringify({ name, description, public: true }) }
  )

  for (let i = 0; i < uris.length; i += 100) {
    await spotifyFirstOk(
      [`/playlists/${created.id}/items`, `/playlists/${created.id}/tracks`],
      { method: 'POST', body: JSON.stringify({ uris: uris.slice(i, i + 100) }) }
    )
  }

  return { id: created.id, url: created.external_urls.spotify, name, count: uris.length }
}

export async function setFollow(friendId: string, follow: boolean) {
  const { supabase, uid } = await requireUserId()
  if (!follow) {
    // drop that friend's playlists from my shuffle (before RLS hides them)
    const { data: theirs } = await supabase.from('playlists').select('id').eq('owner_id', friendId)
    if (theirs?.length) {
      await supabase.from('shuffle_pool').delete().eq('user_id', uid).in('playlist_id', theirs.map((p) => p.id))
    }
  }
  const { error } = follow
    ? await supabase.from('friendships').upsert({ user_id: uid, friend_id: friendId })
    : await supabase.from('friendships').delete().eq('user_id', uid).eq('friend_id', friendId)
  if (error) throw new Error(error.message)
  revalidatePath('/protected')
}
