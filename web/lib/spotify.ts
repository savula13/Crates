import { createClient } from '@/lib/supabase/server'

export const SPOTIFY_SCOPES = [
  'user-read-email',
  'user-top-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'playlist-modify-private',
  'playlist-modify-public',
].join(' ')

/** Thrown when there is no usable Spotify token: the user must log in with Spotify again. */
export class SpotifyAuthError extends Error {
  constructor(message = 'Spotify session missing or expired — log in with Spotify again.') {
    super(message)
  }
}

/** Server-only: the signed-in user's Spotify access token (from spotify_tokens). */
export async function getSpotifyToken() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('spotify_tokens')
    .select('access_token, expires_at')
    .maybeSingle()
  if (!data || new Date(data.expires_at) < new Date()) throw new SpotifyAuthError()
  return data.access_token as string
}

/** Server-only: call the Spotify Web API as the signed-in user. `path` like '/me'. */
export async function spotifyFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getSpotifyToken()
  const url = path.startsWith('http') ? path : `https://api.spotify.com/v1${path}`
  const res = await fetch(url, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (res.status === 401) throw new SpotifyAuthError()
  if (!res.ok) throw new Error(`Spotify ${res.status} on ${path}: ${await res.text()}`)
  if (res.status === 204) return null as T
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}
