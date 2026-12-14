import { Building2, Cpu, Waves, Zap } from 'lucide-react'

import type {
  RollingCardItem,
  RollingCardStackLayout,
  RollingCardTier,
} from './rolling-card-stack.types'

/** The app's accent tokens (`--oklch-*`), used to colour a card's icon. */
export const ROLLING_CARD_ACCENTS = [
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
  'darkblue',
  'black',
] as const

/** Each card further back is narrower and sits higher. Cards past the last tier hide behind it. */
export const TIERS: Record<RollingCardStackLayout, readonly RollingCardTier[]> = {
  desktop: [
    { width: '100%', offset: 0 },
    { width: '90%', offset: 50 },
    { width: '80%', offset: 100 },
    { width: '70%', offset: 150 },
  ],
  mobile: [
    { width: '100%', offset: 0 },
    { width: '92%', offset: 42 },
    { width: '84%', offset: 84 },
    { width: '76%', offset: 126 },
  ],
}

/** Stage size per layout. */
export const STAGE: Record<RollingCardStackLayout, { width: number; height: number }> = {
  desktop: { width: 800, height: 545 },
  mobile: { width: 320, height: 545 },
}

export const SPRING = { type: 'spring', stiffness: 380, damping: 30, mass: 0.75 } as const
export const HOVER_SPRING = { type: 'spring', stiffness: 450, damping: 25 } as const
/** With reduced motion: a quick fade into place instead of a spring. */
export const REDUCED = { type: 'tween', duration: 0.15, ease: 'easeOut' } as const

/** Px a card behind the top one rises on hover. */
export const HOVER_LIFT = 8
/** Px of drag that changes the card. */
export const DRAG_DISTANCE = 80
/** Px/s of flick that changes the card, however short the drag. */
export const DRAG_VELOCITY = 400
export const DRAG_ELASTIC = 0.4
/** Degrees the top card turns per px of drag. */
export const DRAG_TILT = 0.04

export const AUTO_PLAY_INTERVAL = 4000
export const DEFAULT_ACTION_LABEL = 'Explore concept'

export const SAMPLE_CARDS: RollingCardItem[] = [
  {
    id: 'spatial-design',
    caption: 'Spatial Architecture',
    title: 'Sculpting digital calm',
    description:
      'Craft intentional spaces through minimalist geometry, tactile typography, and harmonious micro-interactions.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
    alt: 'A bright modern house with wide glass walls',
    accent: 'orange',
    icon: Building2,
  },
  {
    id: 'neural-intelligence',
    caption: 'Neural Synthesis',
    title: 'Autonomous creative engine',
    description:
      'Synthesize complex datasets into high-fidelity generative interfaces with ultra-low latency inference models.',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=85',
    alt: 'Soft abstract waves of colour',
    accent: 'indigo',
    icon: Cpu,
  },
  {
    id: 'quantum-computing',
    caption: 'Quantum Pipeline',
    title: 'Pure algorithmic speed',
    description:
      'Accelerate mission-critical workflows with quantum-inspired parallel execution and effortless state caching.',
    image:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1600&q=85',
    alt: 'Glossy abstract 3D shapes',
    accent: 'cyan',
    icon: Zap,
  },
  {
    id: 'organic-materials',
    caption: 'Fluid Dynamics',
    title: 'Tactile motion & balance',
    description:
      'Experience natural kinetic inertia designed to mimic liquid viscosity and frictionless physics across every viewport.',
    image:
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1600&q=85',
    alt: 'Swirls of fluid paint',
    accent: 'violet',
    icon: Waves,
  },
]
