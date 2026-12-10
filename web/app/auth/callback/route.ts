import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'

import { safeNextPath } from '@/lib/safe-next-path'
import { createClient } from '@/lib/supabase/server'

// OAuth (Spotify) lands here with ?code=. Exchange it for a session and stash the
// Spotify provider token — this is the only moment Supabase hands it to us.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNextPath(searchParams.get('next'), '/protected', origin)

  if (!code) {
    const msg = searchParams.get('error_description') ?? 'Missing OAuth code'
    redirect(`/auth/error?error=${encodeURIComponent(msg)}`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (error || !data.session) {
    redirect(`/auth/error?error=${encodeURIComponent(error?.message ?? 'No session')}`)
  }

  const { session, user } = data
  if (session.provider_token) {
    const meta = user.user_metadata ?? {}
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: user.id,
      spotify_id: meta.provider_id ?? meta.sub ?? null,
      display_name: meta.full_name ?? meta.name ?? user.email,
      avatar_url: meta.avatar_url ?? meta.picture ?? null,
    })
    const { error: tokenError } = await supabase.from('spotify_tokens').upsert({
      user_id: user.id,
      access_token: session.provider_token,
      refresh_token: session.provider_refresh_token ?? null,
      expires_at: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    if (profileError || tokenError) {
      console.error('Spotify login bookkeeping failed', profileError, tokenError)
    }
  }

  redirect(next)
}
