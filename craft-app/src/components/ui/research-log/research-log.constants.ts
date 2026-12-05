import type { Transition } from 'motion/react'

export const EASE = [0.23, 1, 0.32, 1] as const

export const ENTER: Transition = { duration: 0.22, ease: EASE }
export const COLLAPSE: Transition = { duration: 0.26, ease: EASE }
export const SWAP: Transition = { duration: 0.18, ease: EASE }
export const INSTANT: Transition = { duration: 0 }
// steps that arrive together come in one after another, a streamed step comes in at once
export const STAGGER = 0.06

export const MAX_MARKS = 4
export const STACK_SIZE = 18
export const STACK_OVERLAP = 6

// the highlight sits mid gradient and the size leaves room either side, so each sweep starts off the text
export const SHIMMER =
  'linear-gradient(90deg, var(--muted-foreground) 40%, var(--foreground) 50%, var(--muted-foreground) 60%)'

export const DOMAIN_BRANDS: Record<string, string> = {
  'x.com': 'x',
  'twitter.com': 'x',
  'reddit.com': 'reddit',
  'github.com': 'github',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'wikipedia.org': 'wikipedia',
}

export const FOCUS_RING =
  'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card'
