'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

// Keep in sync with SPOTIFY_SCOPES in lib/spotify.ts (that file is server-only).
const SCOPES = [
  'user-read-email',
  'user-top-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'playlist-modify-private',
  'playlist-modify-public',
].join(' ')

export function SpotifyLoginButton({ label = 'Continue with Spotify' }: { label?: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const login = async () => {
    setIsLoading(true)
    setError(null)
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'spotify',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: SCOPES,
      },
    })
    if (error) {
      setError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        onClick={login}
        disabled={isLoading}
        className="w-full bg-[#1DB954] text-black hover:bg-[#1ed760]"
      >
        {isLoading ? 'Redirecting to Spotify…' : label}
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
