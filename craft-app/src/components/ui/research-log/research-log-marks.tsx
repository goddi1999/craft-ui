import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { NEUTRALS } from '@/lib/colors'
import { cn } from '@/lib/utils'

import { hash, resolveBrand } from './research-log.utils'

// a faint edge keeps the dark marks from sinking into a dark card
const DARK_EDGE = 'stroke-transparent dark:stroke-white/20'

// simple geometric stand-ins drawn on a 20 unit circle, not the brands' logo files
const MARKS: Record<string, ReactNode> = {
  x: (
    <>
      <circle cx="10" cy="10" r="9.5" fill="#000" className={DARK_EDGE} />
      <path d="M6.4 5.6 13.6 14.4" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M13.6 5.6 6.4 14.4" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
    </>
  ),
  reddit: (
    <>
      <circle cx="10" cy="10" r="10" fill="#FF4500" />
      <path d="M10 7.6 11 4.9l2.2.5" stroke="#fff" strokeWidth="0.9" fill="none" />
      <circle cx="13.6" cy="5.5" r="1.1" fill="#fff" />
      <ellipse cx="10" cy="11.6" rx="5.4" ry="3.7" fill="#fff" />
      <circle cx="8" cy="11.1" r="0.95" fill="#FF4500" />
      <circle cx="12" cy="11.1" r="0.95" fill="#FF4500" />
    </>
  ),
  github: (
    <>
      <circle cx="10" cy="10" r="9.5" fill="#24292f" className={DARK_EDGE} />
      <g stroke="#fff" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <circle cx="7.4" cy="6" r="1.4" />
        <circle cx="7.4" cy="14" r="1.4" />
        <circle cx="12.8" cy="7.4" r="1.4" />
        <path d="M7.4 7.4v5.2M12.8 8.8c0 2.6-2.4 3.1-5.4 3.6" />
      </g>
    </>
  ),
  youtube: (
    <>
      <circle cx="10" cy="10" r="10" fill="#FF0000" />
      <path d="M8.1 6.7 13.9 10l-5.8 3.3z" fill="#fff" />
    </>
  ),
  wikipedia: (
    <>
      <circle cx="10" cy="10" r="9.5" fill="#fff" stroke="#d4d4d8" />
      <text
        x="10"
        y="14.1"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="11.5"
        fontWeight="700"
        fill={NEUTRALS.jet}
      >
        W
      </text>
    </>
  ),
  news: (
    <>
      <circle cx="10" cy="10" r="10" fill="#2563eb" />
      <rect x="5.6" y="5.8" width="4" height="3.4" rx="0.5" fill="#fff" />
      <path
        d="M11.4 6.4h3M11.4 8.6h3M5.6 11.4h8.8M5.6 13.8h6.4"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </>
  ),
}

/** A site's mark: a drawn brand glyph, or a coloured letter for anything else. */
/** A brand mark, a lucide icon in a soft circle, or a letter monogram, in that order. */
export function SiteMark({
  brand,
  domain,
  icon: Icon,
  size = 16,
  className,
}: {
  brand?: string
  domain?: string
  icon?: LucideIcon
  size?: number
  className?: string
}) {
  if (Icon) {
    return (
      <span
        aria-hidden
        data-slot="research-log-mark"
        data-kind="icon"
        className={cn(
          'grid shrink-0 place-items-center rounded-full bg-muted text-muted-foreground',
          className,
        )}
        style={{ width: size, height: size }}
      >
        <Icon style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={2.2} />
      </span>
    )
  }

  const resolved = resolveBrand(brand, domain)
  const mark = resolved ? MARKS[resolved] : undefined

  if (mark) {
    return (
      <svg
        aria-hidden
        data-slot="research-log-mark"
        viewBox="0 0 20 20"
        width={size}
        height={size}
        className={cn('block shrink-0 rounded-full', className)}
      >
        {mark}
      </svg>
    )
  }

  const name = (resolved ?? domain ?? '?').replace(/^www\./, '')
  const hue = hash(name) % 360

  return (
    <span
      aria-hidden
      data-slot="research-log-mark"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full leading-none font-bold text-white uppercase',
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.5,
        background: `linear-gradient(135deg, oklch(0.72 0.15 ${hue}), oklch(0.58 0.17 ${(hue + 30) % 360}))`,
      }}
    >
      {name.match(/[a-z0-9]/i)?.[0] ?? '?'}
    </span>
  )
}
