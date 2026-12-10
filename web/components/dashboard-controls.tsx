'use client'

import { useState, useTransition } from 'react'

import { createShuffleMix, saveRecommendations, setFollow, syncPlaylists, toggleShuffle } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong')

export function SyncButton() {
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<string | null>(null)
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              const r = await syncPlaylists()
              setMsg(`Synced ${r.synced} playlists${r.skipped.length ? ` · skipped ${r.skipped.length}` : ''}`)
            } catch (e) {
              setMsg(errMsg(e))
            }
          })
        }
      >
        {pending ? 'Syncing…' : 'Sync from Spotify'}
      </Button>
      {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
    </div>
  )
}

type Created = { id: string; url: string; name: string; count: number }

/** Spotify's embed player for a playlist; it scrolls through the tracks and plays previews. */
export function PlaylistEmbed({ playlist, onClose }: { playlist: Created; onClose?: () => void }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>
          Created <span className="font-medium">“{playlist.name}”</span> · {playlist.count} tracks ·{' '}
          <a href={playlist.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            open in Spotify ↗
          </a>
        </span>
        {onClose && (
          <button type="button" onClick={onClose} className="text-xs text-muted-foreground hover:underline">
            hide
          </button>
        )}
      </div>
      <iframe
        key={playlist.id}
        title={playlist.name}
        src={`https://open.spotify.com/embed/playlist/${playlist.id}?utm_source=generator&theme=0`}
        width="100%"
        height="452"
        className="rounded-xl border-0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </div>
  )
}

export function MixButton({ poolSize }: { poolSize: number }) {
  const [pending, start] = useTransition()
  const [result, setResult] = useState<Created | null>(null)
  const [error, setError] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={pending || poolSize === 0}
          className="bg-[#1DB954] text-black hover:bg-[#1ed760]"
          onClick={() =>
            start(async () => {
              setError(null)
              try {
                setResult(await createShuffleMix())
              } catch (e) {
                setError(errMsg(e))
              }
            })
          }
        >
          {pending ? 'Shuffling…' : `Shuffle ${poolSize} playlist${poolSize === 1 ? '' : 's'} into a mix`}
        </Button>
        {error && <span className="text-sm text-red-500">{error}</span>}
      </div>
      {result && <PlaylistEmbed playlist={result} onClose={() => setResult(null)} />}
    </div>
  )
}

type TrackRec = {
  track_id: string
  name: string
  artist_names: string[]
  album_art: string | null
  because: string
}

/** Recommended songs with per-track selection; saves only the picked ones. */
export function TrackRecList({ recs }: { recs: TrackRec[] }) {
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [pending, start] = useTransition()
  const [result, setResult] = useState<Created | null>(null)
  const [error, setError] = useState<string | null>(null)

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const allPicked = picked.size === recs.length

  const save = () =>
    start(async () => {
      setError(null)
      try {
        // keep the on-screen order
        setResult(await saveRecommendations(recs.map((r) => r.track_id).filter((id) => picked.has(id))))
        setPicked(new Set())
      } catch (e) {
        setError(errMsg(e))
      }
    })

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">Songs you&apos;d probably like</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-xs text-muted-foreground hover:underline"
            onClick={() => setPicked(allPicked ? new Set() : new Set(recs.map((r) => r.track_id)))}
          >
            {allPicked ? 'Clear' : 'Select all'}
          </button>
          <Button
            size="sm"
            className="bg-[#1DB954] text-black hover:bg-[#1ed760]"
            disabled={pending || picked.size === 0}
            onClick={save}
          >
            {pending ? 'Saving…' : `Save ${picked.size || ''} pick${picked.size === 1 ? '' : 's'} to Spotify`}
          </Button>
        </div>
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}

      <ol className="grid gap-1 sm:grid-cols-2">
        {recs.map((t) => {
          const on = picked.has(t.track_id)
          return (
            <li key={t.track_id}>
              <div
                className={cn(
                  'flex items-center gap-3 rounded-md border border-transparent p-2 hover:bg-muted',
                  on && 'border-[#1DB954] bg-[#1DB954]/10'
                )}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(t.track_id)}
                  className="size-4 shrink-0 accent-[#1DB954]"
                  aria-label={`Pick ${t.name}`}
                />
                <button
                  type="button"
                  onClick={() => toggle(t.track_id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded bg-muted text-xs">
                    {t.album_art ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.album_art} alt="" className="size-full object-cover" />
                    ) : (
                      '♪'
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{t.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {t.artist_names.join(', ')} · <span className="text-[#1DB954]">{t.because}</span>
                    </div>
                  </div>
                </button>
                <a
                  href={`https://open.spotify.com/track/${t.track_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 px-1 text-xs text-muted-foreground hover:text-foreground"
                  title="Open in Spotify"
                >
                  ↗
                </a>
              </div>
            </li>
          )
        })}
      </ol>

      {result && <PlaylistEmbed playlist={result} onClose={() => setResult(null)} />}
    </div>
  )
}

export function PlaylistCard({
  id,
  name,
  description,
  imageUrl,
  trackCount,
  inPool,
}: {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  trackCount: number
  inPool: boolean
}) {
  const [checked, setChecked] = useState(inPool)
  const [pending, start] = useTransition()
  const toggle = () => {
    const next = !checked
    setChecked(next)
    start(async () => {
      try {
        await toggleShuffle(id, next)
      } catch {
        setChecked(!next)
      }
    })
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={cn(
        'flex items-center gap-3 rounded-lg border p-3 text-left transition hover:bg-muted/50',
        checked && 'border-[#1DB954] bg-[#1DB954]/10'
      )}
    >
      <div className="size-14 shrink-0 overflow-hidden rounded bg-muted">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-lg font-semibold text-muted-foreground">
            {name.slice(0, 1)}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {trackCount} tracks{description ? ` · ${description}` : ''}
        </div>
      </div>
      <input type="checkbox" readOnly checked={checked} className="size-4 accent-[#1DB954]" tabIndex={-1} />
    </button>
  )
}

export function FollowButton({ friendId, following }: { friendId: string; following: boolean }) {
  const [pending, start] = useTransition()
  return (
    <Button
      size="sm"
      variant={following ? 'outline' : 'default'}
      disabled={pending}
      onClick={() => start(() => setFollow(friendId, !following))}
    >
      {pending ? '…' : following ? 'Following' : 'Follow'}
    </Button>
  )
}
