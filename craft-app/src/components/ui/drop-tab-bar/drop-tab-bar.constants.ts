import {
  Anchor,
  Bike,
  BookOpen,
  Bus,
  Calendar,
  Camera,
  Car,
  Cloud,
  Crown,
  Droplet,
  Flag,
  Flame,
  Gem,
  Globe,
  Headphones,
  Image,
  Key,
  Leaf,
  Mail,
  MessageSquare,
  Moon,
  Music,
  Phone,
  Plane,
  Printer,
  Shield,
  ShoppingCart,
  Star,
  Sun,
  TreePine,
  Trophy,
  Umbrella,
  Wallet,
  Zap,
} from 'lucide-react'

import type { DropTabIcon } from './drop-tab-bar.types'

/** The icons of the field behind the bar, row after row. */
export const FIELD_ICONS: readonly DropTabIcon[] = [
  Camera,
  Calendar,
  Mail,
  ShoppingCart,
  Key,
  Headphones,
  Wallet,
  BookOpen,
  Image,
  Star,
  MessageSquare,
  Phone,
  Shield,
  Flag,
  Umbrella,
  Plane,
  Car,
  Bus,
  Bike,
  Globe,
  Flame,
  Droplet,
  Leaf,
  TreePine,
  Anchor,
  Sun,
  Moon,
  Cloud,
  Zap,
  Trophy,
  Crown,
  Gem,
  Music,
  Printer,
]
/** Enough to fill a large stage; what does not fit is cut off. */
export const FIELD_COUNT = 420

/** The drop falls: it speeds up all the way and is not slowed before it hits. */
export const FALL = { ms: 340, across: 150, height: 210, steps: 10 } as const
/** The colour leaves the old icon: thrown up, slowing down, fading at the end. */
export const LEAVE = { ms: 380, across: 130, height: 190, steps: 8 } as const

/** The ring that runs through the field from where the drop hit. */
export const WAVE = { pxPerMs: 0.85, ms: 950, reach: 460, rest: 0.16 } as const

/** The icon gives way under the drop, then springs back. Volume is kept: wide means flat. */
export const HIT_SQUASH = {
  frames: ['scale(1)', 'scale(1.22, 0.8)', 'scale(0.93, 1.08)', 'scale(1)'],
  ms: 420,
  easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
} as const
