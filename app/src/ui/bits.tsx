import type { CSSProperties, ReactNode } from 'react'
import type { Look, Me, Profile } from '../lib/types'

/** Two equal circles meeting: the mark. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size * 1.5} height={size} viewBox="0 0 48 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="var(--brand)" />
      <circle cx="32" cy="16" r="14" fill="var(--gold)" style={{ mixBlendMode: 'multiply' }} />
      <path d="M24 4.5a14 14 0 0 1 0 23 14 14 0 0 1 0-23Z" fill="var(--ink-fixed)" opacity=".85" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Logo size={22} />
      <span>
        looks<b>match</b>
      </span>
    </span>
  )
}

/** Illustrated placeholder portrait. `variant` gives each profile several distinct "photos". */
export function Portrait({ look, variant = 0, className, style }: { look: Look; variant?: number; className?: string; style?: CSSProperties }) {
  const id = `${look.bg[0]}${look.bg[1]}${variant}`.replace(/#/g, '')
  const zoom = [1, 1.35, 0.9][variant % 3]
  const dx = [0, -18, 26][variant % 3]
  const angle = [160, 20, 250][variant % 3]
  const cap = 'M95 176C84 92 216 92 205 176C202 148 180 131 150 134C120 131 98 148 95 176Z'
  return (
    <svg className={className} style={style} viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Profile picture">
      <defs>
        <linearGradient id={id} gradientTransform={`rotate(${angle} .5 .5)`}>
          <stop offset="0" stopColor={look.bg[variant % 2]} />
          <stop offset="1" stopColor={look.bg[(variant + 1) % 2]} />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${id})`} />
      <circle cx={variant % 2 ? 60 : 245} cy={variant % 2 ? 300 : 80} r="90" fill="#fff" opacity=".16" />
      <g transform={`translate(${150 + dx} 215) scale(${zoom}) translate(-150 -200)`}>
        {look.hair === 'long' && <path d="M90 176C80 84 220 84 210 176L220 300C190 312 110 312 80 300Z" fill={look.hairColor} />}
        {look.hair === 'bob' && <path d="M88 176C80 88 220 88 212 176L214 240C196 252 104 252 86 240Z" fill={look.hairColor} />}
        {look.hair === 'bun' && <circle cx="150" cy="96" r="26" fill={look.hairColor} />}
        <path d="M30 420C30 306 96 272 150 272C204 272 270 306 270 420Z" fill={look.top} />
        <path d="M130 214h40v52c0 12-9 20-20 20s-20-8-20-20Z" fill={look.skin} />
        <path d="M130 240c12 8 28 8 40 0v10c-12 9-28 9-40 0Z" fill="#000" opacity=".12" />
        <ellipse cx="150" cy="172" rx="52" ry="63" fill={look.skin} />
        {look.hair === 'curly' ? (
          <g fill={look.hairColor}>
            {[[104, 132], [122, 110], [150, 102], [178, 110], [196, 132], [100, 158], [200, 158], [136, 124], [166, 124]].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="21" />
            ))}
          </g>
        ) : (
          <path d={cap} fill={look.hairColor} opacity={look.hair === 'buzz' ? 0.55 : 1} />
        )}
      </g>
    </svg>
  )
}

export function Face({ who, variant = 0, className }: { who: Profile | Me; variant?: number; className?: string }) {
  const photos = 'photos' in who ? who.photos : []
  if (photos.length) return <img className={className} src={photos[variant % photos.length]} alt="" />
  return <Portrait className={className} look={who.look} variant={variant} />
}

const paths: Record<string, ReactNode> = {
  heart: <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3Z" />,
  x: <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />,
  star: <path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7Z" />,
  undo: <path d="M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  bolt: <path d="M13.5 2 5 13.5h5.5L9.5 22 19 10h-6Z" />,
  cards: <path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-4.5 3v10M21.5 7v10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  chat: <path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />,
  back: <path d="M14.5 5 8 12l6.5 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  down: <path d="m5 9 7 6.5L19 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  info: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v6m0-9.2v.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />,
  plus: <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />,
  send: <path d="M4 12 20 4l-5 16-3.5-6.5Z" />,
  pin: <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" fill="none" stroke="currentColor" strokeWidth="2" />,
  camera: <path d="M4 8h3.5L9 5.5h6L16.500 8H20v11H4Zm8 8.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  lock: <path d="M6 10.500h12V20H6Zm2.500 0V8a3.500 3.500 0 0 1 7 0v2.500" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" />,
}

export function Icon({ name, size = 24 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export function Verified() {
  return (
    <span className="verified" title="Photo verified">
      <Icon name="check" size={12} />
    </span>
  )
}
