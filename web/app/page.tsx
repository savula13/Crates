import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from 'next/font/google'
import Link from 'next/link'

const display = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display' })
const body = Instrument_Sans({ subsets: ['latin'], variable: '--f-body' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-mono' })

// Sleeve art is pure CSS so the page ships zero images.
const SLEEVES = [
  {
    name: 'Gym Hype',
    owner: 'Jordan',
    art: 'repeating-linear-gradient(135deg,#16130f 0 16px,#d7ff3a 16px 32px)',
  },
  {
    name: 'Throwback Bangers',
    owner: 'Maya',
    art: 'repeating-radial-gradient(circle at 50% 50%,#f3c623 0 11px,#e2412b 11px 22px)',
  },
  {
    name: 'Late Night Drive',
    owner: 'Maya',
    art: 'radial-gradient(circle at 28% 72%,#ff5a1f 0 17%,transparent 18%),repeating-linear-gradient(0deg,#1b2a4a 0 7px,#22355f 7px 14px)',
  },
  {
    name: 'Sunday Reset',
    owner: 'Jordan',
    art: 'radial-gradient(circle at 50% 56%,#ff8a3d 0 15%,transparent 16%),linear-gradient(180deg,#9fc8b5 0 56%,#ece3cb 56%)',
  },
  {
    name: 'Main Character Energy',
    owner: 'You',
    art: 'conic-gradient(from 30deg at 40% 60%,#f6d3c4,#ff7aa2,#f6d3c4,#ffb36b,#f6d3c4)',
  },
]

const FAN = [
  { r: -22, x: -150, d: 0.05 },
  { r: -11, x: -75, d: 0.12 },
  { r: 0, x: 0, d: 0.19 },
  { r: 11, x: 75, d: 0.26 },
  { r: 22, x: 150, d: 0.33 },
]

const TICKER = [
  'Shuffle across crates',
  'Because you like Fleetwood Mac',
  'Your whole circle, not just one friend',
  'Maya made a new playlist',
  '82% match',
  'One mix, every playlist',
  'On 3 of your friends’ playlists',
  'Dig deeper',
]

const MIX = [
  ['Dreams', 'Fleetwood Mac', 'Maya'],
  ['Blinding Lights', 'The Weeknd', 'You'],
  ['Heat Waves', 'Glass Animals', 'Jordan'],
  ['Mr. Brightside', 'The Killers', 'Maya'],
  ['Redbone', 'Childish Gambino', 'You'],
]

const RECS = [
  ['HUMBLE.', 'Kendrick Lamar', 'Because you like Kendrick Lamar', true],
  ['Do I Wanna Know?', 'Arctic Monkeys', 'On 2 of your friends’ playlists', true],
  ['Africa', 'TOTO', 'From Maya’s crate', false],
  ['Levitating', 'Dua Lipa', 'Because you like Dua Lipa', true],
] as const

const CSS = `
.crates{--bg:#15110d;--ink:#f2e8d5;--mute:#a89a83;--hot:#ff5a1f;--mus:#f3c623;--line:rgba(242,232,213,.14);
  background:var(--bg);color:var(--ink);font-family:var(--f-body),sans-serif;overflow-x:hidden}
.crates .fd{font-family:var(--f-display),serif}
.crates .fm{font-family:var(--f-mono),monospace;letter-spacing:.08em;text-transform:uppercase}
.grain{position:fixed;inset:-50%;pointer-events:none;z-index:50;opacity:.09;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation:grain 1.2s steps(6) infinite}
@keyframes grain{0%{transform:translate(0,0)}33%{transform:translate(-3%,2%)}66%{transform:translate(2%,-3%)}100%{transform:translate(0,0)}}
.glow{background:radial-gradient(60% 50% at 70% 40%,rgba(255,90,31,.22),transparent 70%),radial-gradient(40% 40% at 10% 90%,rgba(243,198,35,.10),transparent 70%)}
.sleeve{position:absolute;left:50%;bottom:0;width:230px;height:230px;margin-left:-115px;transform-origin:50% 140%;
  transform:translateX(var(--x)) rotate(var(--r));animation:fan 1.1s cubic-bezier(.2,.9,.2,1) both;animation-delay:var(--d);
  box-shadow:0 30px 60px -20px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.08);transition:transform .35s cubic-bezier(.2,.9,.2,1)}
.sleeve:hover{transform:translateX(var(--x)) rotate(var(--r)) translateY(-26px)}
@keyframes fan{from{opacity:0;transform:translateY(80px) rotate(0)}to{opacity:1;transform:translateX(var(--x)) rotate(var(--r))}}
.vinyl{border-radius:9999px;background:
  radial-gradient(circle,var(--hot) 0 15%,#0d0b09 15.5% 17%,transparent 17.5%),
  repeating-radial-gradient(circle,#0f0d0b 0 2px,#1d1915 2px 3px);
  box-shadow:0 20px 50px -10px rgba(0,0,0,.9),inset 0 0 0 2px #000}
.vinyl::after{content:'';position:absolute;inset:0;border-radius:inherit;
  background:conic-gradient(from 0deg,transparent 0 20%,rgba(255,255,255,.13) 25%,transparent 32% 70%,rgba(255,255,255,.08) 75%,transparent 82%)}
.spin{animation:spin 3.2s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.rise-in{animation:risein 1s cubic-bezier(.2,.9,.2,1) both}
@keyframes risein{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
.marquee{display:flex;width:max-content;animation:marq 28s linear infinite}
@keyframes marq{to{transform:translateX(-50%)}}
@supports (animation-timeline: view()){
  .reveal{animation:reveal linear both;animation-timeline:view();animation-range:entry 0% cover 28%}
  .drift{animation:drift linear both;animation-timeline:view();animation-range:cover 0% cover 100%}
}
@keyframes reveal{from{opacity:0;transform:translateY(70px) scale(.97)}to{opacity:1;transform:none}}
@keyframes drift{from{transform:translateX(-6%)}to{transform:translateX(4%)}}
.eq span{display:inline-block;width:3px;margin-right:2px;background:var(--hot);animation:eq .9s ease-in-out infinite alternate}
@keyframes eq{from{height:3px}to{height:14px}}
`

function Sleeve({ art, className = '' }: { art: string; className?: string }) {
  return <div className={`aspect-square rounded-[3px] ${className}`} style={{ background: art }} />
}

export default function Landing() {
  return (
    <main className={`crates ${display.variable} ${body.variable} ${mono.variable} relative min-h-svh`}>
      <style>{CSS}</style>
      <div className="grain" aria-hidden />

      {/* NAV */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <span className="fd text-2xl font-semibold italic">Crates</span>
        <div className="flex items-center gap-6">
          <span className="fm hidden text-[11px] text-[var(--mute)] sm:inline">Spotify × Supabase</span>
          <Link
            href="/protected"
            className="fm rounded-full border border-[var(--line)] px-4 py-2 text-[11px] transition hover:border-[var(--ink)]"
          >
            Open app →
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="glow relative">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-8 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="relative z-10">
            <p className="fm rise-in mb-6 text-[11px] text-[var(--hot)]" style={{ animationDelay: '.05s' }}>
              ● Now spinning — your friends’ playlists
            </p>
            <h1
              className="fd rise-in text-[clamp(3.2rem,6vw,6rem)] leading-[.9] font-light tracking-[-.035em]"
              style={{ animationDelay: '.12s' }}
            >
              Dig through
              <br />
              your friends’
              <br />
              <em className="font-normal text-[var(--hot)]">crates.</em>
            </h1>
            <p
              className="rise-in mt-8 max-w-md text-lg leading-relaxed text-[var(--mute)]"
              style={{ animationDelay: '.22s' }}
            >
              Crates connects to Spotify, pulls in your playlists and your friends’, shuffles any mix of them into
              one, and tells you which of their songs you’re going to love.
            </p>
            <div className="rise-in mt-10 flex flex-wrap items-center gap-5" style={{ animationDelay: '.32s' }}>
              <Link
                href="/auth/login"
                className="group inline-flex items-center gap-3 rounded-full bg-[var(--hot)] px-7 py-4 font-medium text-[#15110d] shadow-[0_10px_40px_-10px_var(--hot)] transition hover:-translate-y-0.5"
              >
                Connect Spotify
                <span className="transition group-hover:translate-x-1">→</span>
              </Link>
              <span className="fm text-[11px] text-[var(--mute)]">Free · 30 seconds · no downloads</span>
            </div>
          </div>

          {/* fanned crate */}
          <div className="relative mx-auto h-[440px] w-full max-w-[560px]">
            <div className="rise-in absolute top-[2%] left-1/2 -ml-[125px] size-[250px]" style={{ animationDelay: '.5s' }}>
              <div className="vinyl spin relative size-full" />
            </div>
            {SLEEVES.map((s, i) => (
              <div
                key={s.name}
                className="sleeve rounded-[4px]"
                style={
                  {
                    background: s.art,
                    '--r': `${FAN[i].r}deg`,
                    '--x': `${FAN[i].x}px`,
                    '--d': `${FAN[i].d}s`,
                  } as React.CSSProperties
                }
              >
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10">
                  <div className="fd text-lg leading-tight font-medium text-white italic">{s.name}</div>
                  <div className="fm mt-1 text-[10px] text-white/70">{s.owner === 'You' ? 'Your' : `${s.owner}’s`} crate</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="relative -rotate-[1.5deg] border-y border-black/30 bg-[var(--hot)] py-4 text-[#15110d]">
        <div className="marquee">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="fd flex items-center gap-8 pr-8 text-3xl italic whitespace-nowrap">
              {t} <span className="text-xl not-italic">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <p className="fm reveal mb-14 text-[11px] text-[var(--mute)]">Side A — How it works</p>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
          {[
            ['01', 'Connect', 'Log in with Spotify. Crates syncs your playlists into your own crate in seconds.'],
            ['02', 'Follow', 'Follow friends on Crates and browse every playlist in their crate.'],
            ['03', 'Shuffle', 'Pick any mix of yours and theirs. Crates shuffles them into one new Spotify playlist.'],
          ].map(([n, t, d]) => (
            <div key={n} className="reveal bg-[var(--bg)] p-8 md:p-10">
              <div className="fd text-[5.5rem] leading-none font-light text-[var(--hot)] italic">{n}</div>
              <h3 className="fd mt-6 text-3xl">{t}</h3>
              <p className="mt-3 leading-relaxed text-[var(--mute)]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* NOT A BLEND */}
      <section className="mx-auto max-w-7xl px-6 pb-32">
        <div className="grid items-start gap-16 lg:grid-cols-[1fr_1.1fr]">
          <div className="reveal">
            <p className="fm mb-5 text-[11px] text-[var(--hot)]">Interlude · Why Crates</p>
            <h2 className="fd text-[clamp(2.6rem,5vw,4.4rem)] leading-[.95] font-light tracking-tight">
              Not another
              <br />
              <em className="text-[var(--mus)]">blend.</em>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--mute)]">
              A blend mashes two people into one algorithmic playlist. Crates is your whole circle: every friend’s
              real playlists, the songs your friends have in common, and what everyone’s been adding lately.
            </p>
            <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] text-sm">
              {[
                ['One friend at a time', 'Your whole friend circle at once'],
                ['An algorithm picks the songs', 'You pick the playlists to shuffle'],
                ['One merged playlist', 'Browse every friend’s real crate'],
                ['No reasons given', '“On 3 of your friends’ playlists”'],
              ].map(([a, b]) => (
                <div key={a} className="grid grid-cols-2 bg-[var(--bg)]">
                  <span className="p-4 text-[var(--mute)] line-through decoration-[var(--mute)]/40">{a}</span>
                  <span className="border-l border-[var(--line)] p-4">
                    <span className="mr-2 text-[var(--hot)]">✦</span>
                    {b}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="reveal">
            <div className="rounded-2xl border border-[var(--line)] bg-[#1d1813] p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]">
              <div className="flex items-center justify-between px-3 py-3">
                <span className="fm text-[11px] text-[var(--mute)]">Fresh in your circle</span>
                <span className="fm flex items-center gap-1.5 text-[9px] text-[var(--hot)]">
                  <span className="size-1.5 animate-pulse rounded-full bg-[var(--hot)]" />
                  Live
                </span>
              </div>
              {[
                { who: 'Maya', what: 'made a new playlist', item: 'Late Night Drive', when: '2h', art: SLEEVES[2].art },
                { who: 'Jordan', what: 'added Heat Waves to', item: 'Sunday Reset', when: '5h', art: SLEEVES[3].art },
                { who: 'Maya + Jordan', what: 'both have', item: 'Dreams — Fleetwood Mac', when: 'mutual', art: SLEEVES[1].art },
                { who: 'Jordan', what: 'added HUMBLE. to', item: 'Gym Hype', when: '1d', art: SLEEVES[0].art },
              ].map((e) => (
                <div key={e.who + e.item} className="flex items-center gap-4 rounded-xl p-3 hover:bg-white/[.03]">
                  <div className="relative">
                    <Sleeve art={e.art} className="size-12" />
                    <span className="absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full border-2 border-[#1d1813] bg-[var(--ink)] text-[10px] font-semibold text-black">
                      {e.who.slice(0, 1)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <span className="font-medium">{e.who}</span>{' '}
                    <span className="text-[var(--mute)]">{e.what}</span>{' '}
                    <span className="fd italic">{e.item}</span>
                  </div>
                  <span
                    className={`fm shrink-0 text-[10px] ${e.when === 'mutual' ? 'text-[var(--hot)]' : 'text-[var(--mute)]'}`}
                  >
                    {e.when}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SHUFFLE SHOWCASE */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 pb-32 lg:grid-cols-2">
        <div className="reveal">
          <p className="fm mb-5 text-[11px] text-[var(--hot)]">Track 01 · The shuffle</p>
          <h2 className="fd text-[clamp(2.6rem,5vw,4.4rem)] leading-[.95] font-light tracking-tight">
            Five playlists.
            <br />
            Three people.
            <br />
            <em className="text-[var(--mus)]">One mix.</em>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--mute)]">
            Tick any playlists, yours or a friend’s. Crates removes the duplicates, shuffles everything, saves it
            straight to your Spotify, and plays it right on the page.
          </p>
        </div>

        <div className="reveal relative">
          <div className="grid grid-cols-2 gap-3">
            {SLEEVES.slice(0, 4).map((s, i) => (
              <div
                key={s.name}
                className={`flex items-center gap-3 rounded-xl border p-3 ${
                  i !== 2 ? 'border-[var(--hot)] bg-[var(--hot)]/10' : 'border-[var(--line)] opacity-50'
                }`}
              >
                <Sleeve art={s.art} className="size-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.name}</div>
                  <div className="fm text-[10px] text-[var(--mute)]">{s.owner}</div>
                </div>
                <span
                  className={`flex size-5 items-center justify-center rounded-full text-[11px] ${
                    i !== 2 ? 'bg-[var(--hot)] text-black' : 'border border-[var(--line)]'
                  }`}
                >
                  {i !== 2 ? '✓' : ''}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--line)] bg-[#1d1813] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]">
            <div className="flex items-center gap-4 p-4">
              <div className="grid size-20 shrink-0 grid-cols-2 overflow-hidden rounded-md">
                {[0, 1, 3, 4].map((i) => (
                  <Sleeve key={i} art={SLEEVES[i].art} className="rounded-none" />
                ))}
              </div>
              <div className="min-w-0">
                <div className="fm text-[10px] text-[var(--mute)]">Playlist · just created</div>
                <div className="fd truncate text-2xl italic">Shuffle Mix · Dec 10</div>
                <div className="mt-1 text-xs text-[var(--mute)]">Shuffled from 3 crates · 64 tracks</div>
              </div>
            </div>
            <ol className="border-t border-[var(--line)]">
              {MIX.map(([t, a, who], i) => (
                <li
                  key={t}
                  className={`flex items-center gap-4 px-4 py-2.5 text-sm ${i === 0 ? 'bg-white/[.04]' : ''}`}
                >
                  <span className="fm w-5 text-[10px] text-[var(--mute)]">
                    {i === 0 ? (
                      <span className="eq inline-flex items-end">
                        <span />
                        <span style={{ animationDelay: '.2s' }} />
                        <span style={{ animationDelay: '.4s' }} />
                      </span>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className={`flex-1 truncate ${i === 0 ? 'text-[var(--hot)]' : ''}`}>
                    {t} <span className="text-[var(--mute)]">— {a}</span>
                  </span>
                  <span className="fm text-[10px] text-[var(--mute)]">from {who}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* RECOMMENDATIONS */}
      <section className="relative border-y border-[var(--line)] bg-[#1b1611] py-32">
        <div className="drift pointer-events-none absolute -top-10 right-0 left-0 overflow-hidden whitespace-nowrap select-none">
          <span className="fd text-[16vw] leading-none font-light text-white/[.03] italic">you’ll like this</span>
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="reveal">
            <p className="fm mb-5 text-[11px] text-[var(--hot)]">Track 02 · Recommendations</p>
            <h2 className="fd text-[clamp(2.6rem,5vw,4.4rem)] leading-[.95] font-light tracking-tight">
              Your friends have
              <br />
              <em className="text-[var(--hot)]">great taste.</em>
              <br />
              Here’s the proof.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--mute)]">
              Crates compares your listening with every crate you follow. It ranks their playlists by how well they
              match you, finds the songs you don’t have yet, and tells you why each one made the list.
            </p>

            <div className="mt-10 flex items-center gap-5 rounded-2xl border border-[var(--line)] p-5">
              <Sleeve art={SLEEVES[2].art} className="size-20 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="fd text-xl italic">Late Night Drive</div>
                <div className="text-xs text-[var(--mute)]">from Maya · you both like The Weeknd, Fleetwood Mac</div>
              </div>
              <div className="text-right">
                <div className="fd text-5xl leading-none font-light text-[var(--mus)]">82%</div>
                <div className="fm mt-1 text-[10px] text-[var(--mute)]">match</div>
              </div>
            </div>
          </div>

          <div className="reveal self-center">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2">
              <div className="flex items-center justify-between px-3 py-3">
                <span className="fm text-[11px] text-[var(--mute)]">Songs you’d probably like</span>
                <span className="rounded-full bg-[var(--hot)] px-3 py-1 text-xs font-medium text-black">
                  Save 3 picks to Spotify
                </span>
              </div>
              {RECS.map(([t, a, why, on], i) => (
                <div
                  key={t}
                  className={`flex items-center gap-4 rounded-xl p-3 ${on ? 'bg-[var(--hot)]/[.08]' : ''}`}
                >
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-[5px] text-[11px] ${
                      on ? 'bg-[var(--hot)] text-black' : 'border border-[var(--line)]'
                    }`}
                  >
                    {on ? '✓' : ''}
                  </span>
                  <Sleeve art={SLEEVES[(i + 1) % 5].art} className="size-11 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{t}</div>
                    <div className="truncate text-xs text-[var(--mute)]">{a}</div>
                  </div>
                  <span className="fm hidden rounded-full border border-[var(--hot)]/40 px-3 py-1 text-[10px] text-[var(--hot)] sm:inline">
                    {why}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* UNDER THE HOOD */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <div className="reveal mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="fm mb-5 text-[11px] text-[var(--mute)]">Side B — Liner notes</p>
            <h2 className="fd text-[clamp(2.4rem,4.5vw,4rem)] leading-[.95] font-light tracking-tight">
              Pressed on <em className="text-[#3ecf8e]">Supabase.</em>
            </h2>
          </div>
          <p className="max-w-sm text-[var(--mute)]">
            No separate backend service. Auth, data, privacy rules and recommendations all live in Supabase.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {[
            ['Auth', 'Spotify login through Supabase Auth. The session and Spotify token are handled server-side in Next.js.'],
            ['Row Level Security', 'You see your own crate and the crates of people you follow. Policies enforce it in Postgres.'],
            ['SQL recommendations', 'Matches and “because you like…” reasons come from Postgres functions called with one RPC.'],
          ].map(([t, d]) => (
            <div key={t} className="reveal rounded-2xl border border-[var(--line)] p-7">
              <div className="mb-8 size-2.5 rounded-full bg-[#3ecf8e] shadow-[0_0_20px_#3ecf8e]" />
              <h3 className="fd text-2xl">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--mute)]">{d}</p>
            </div>
          ))}
        </div>

        <pre
          className="reveal mt-4 overflow-x-auto rounded-2xl border border-[var(--line)] bg-[#0f0c09] p-7 text-[13px] leading-relaxed"
          style={{ fontFamily: 'var(--f-mono), monospace' }}
        >
          <span className="text-[var(--mute)]">-- recommend_tracks(): friends’ songs you don’t have, with a reason</span>
          {'\n'}
          <span className="text-[var(--hot)]">select</span> s.name,{'\n'}
          {'  '}
          <span className="text-[var(--hot)]">case when</span> cardinality(s.matched) {'>'} 0{' '}
          <span className="text-[var(--hot)]">then</span>{' '}
          <span className="text-[var(--mus)]">&apos;Because you like &apos;</span> || s.matched[1]{'\n'}
          {'       '}
          <span className="text-[var(--hot)]">when</span> s.appearances {'>'} 1{' '}
          <span className="text-[var(--hot)]">then</span>{' '}
          <span className="text-[var(--mus)]">&apos;On &apos;</span> || s.appearances ||{' '}
          <span className="text-[var(--mus)]">&apos; of your friends&apos;&apos; playlists&apos;</span>{' '}
          <span className="text-[var(--hot)]">end</span>,{'\n'}
          {'  '}3 * cardinality(s.matched) + 2 * cardinality(s.friends) + s.appearances{' '}
          <span className="text-[var(--hot)]">as</span> score{'\n'}
          <span className="text-[var(--hot)]">from</span> scored s <span className="text-[var(--hot)]">order by</span>{' '}
          score <span className="text-[var(--hot)]">desc</span>;
        </pre>
      </section>

      {/* FINAL CTA */}
      <section className="glow relative overflow-hidden border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-36 text-center">
          <div className="vinyl spin relative mb-12 size-40" />
          <h2 className="fd text-[clamp(3.5rem,10vw,9rem)] leading-[.85] font-light tracking-[-.04em]">
            Start <em className="text-[var(--hot)]">digging.</em>
          </h2>
          <Link
            href="/auth/login"
            className="mt-12 inline-flex items-center gap-3 rounded-full bg-[var(--ink)] px-8 py-4 font-medium text-[#15110d] transition hover:-translate-y-0.5"
          >
            Connect Spotify →
          </Link>
        </div>
        <footer className="fm mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-[var(--line)] px-6 py-8 text-[10px] text-[var(--mute)]">
          <span>Crates © 2026</span>
          <span>Built with Next.js · Supabase · Spotify Web API</span>
        </footer>
      </section>
    </main>
  )
}
