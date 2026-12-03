import { AudioLines, MessageCircle, Zap } from 'lucide-react'
import { createElement as h } from 'react'

import type { GlowIconItem } from './proximity-glow-window.types'

/** Window size as a share of the stage, measured off the reference (375 × 500 on 1080). */
export const WINDOW_WIDTH = 0.32
export const WINDOW_HEIGHT = 0.5
export const WINDOW_RADIUS = 14

export const DEFAULT_REACH = 170
export const KEY_STEP = 12

// icons lift a touch while held and spring home with a small settle
export const HOME_SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const
export const LIFT_SCALE = 1.06

// generic stand-ins for the chat, music, ring and alert apps in the reference (no brand marks)
export const DEFAULT_ICONS: readonly GlowIconItem[] = [
  {
    id: 'chat',
    label: 'Chat',
    color: '#818cf8',
    tileClassName: 'bg-[#6366f1]',
    icon: h(MessageCircle, { className: 'size-[46%] fill-white stroke-white' }),
    x: 0.2,
    y: 0.5,
  },
  {
    id: 'music',
    label: 'Music',
    color: '#22c55e',
    icon: h(
      'span',
      { className: 'grid size-[70%] place-items-center rounded-full bg-[#22c55e]' },
      h(AudioLines, { className: 'size-[60%] stroke-[2.6] text-black/80' }),
    ),
    x: 0.48,
    y: 0.88,
  },
  {
    id: 'ring',
    label: 'Ring',
    color: '#a855f7',
    icon: h('span', {
      className: 'size-[56%] rounded-full border-[0.32rem] border-[#a855f7] shadow-[0_0_12px_rgb(168_85_247/.45)]',
    }),
    x: 0.8,
    y: 0.56,
  },
  {
    id: 'alert',
    label: 'Alert',
    color: '#fb7185',
    icon: h(Zap, { className: 'size-[50%] fill-[#fb7185] stroke-[#fb7185]' }),
    x: 0.6,
    y: 0.1,
  },
]
