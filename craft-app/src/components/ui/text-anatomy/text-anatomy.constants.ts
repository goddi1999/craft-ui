import { AtSign, Link, Mail, User } from 'lucide-react'

import type { TextAnatomyPart } from './text-anatomy.types'

/** The app's accent tokens (`--oklch-*`). */
export const TEXT_ANATOMY_COLORS = [
  'violet',
  'indigo',
  'blue',
  'teal',
  'green',
  'orange',
  'pink',
] as const

export const DEFAULT_TEXT = 'maya@example.com'

export const DEFAULT_PARTS: TextAnatomyPart[] = [
  { id: 'name', label: 'Name', icon: User, match: 'maya' },
  { id: 'website', label: 'Website', icon: Link, match: 'example.com' },
  { id: 'email', label: 'Email', icon: Mail, match: 'maya@example.com' },
  { id: 'social', label: 'Social', icon: AtSign, match: '@example.com' },
]

/** Shared by every fade and slide, so the text, bracket and icon move as one. */
export const MOTION =
  'duration-350 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity'
