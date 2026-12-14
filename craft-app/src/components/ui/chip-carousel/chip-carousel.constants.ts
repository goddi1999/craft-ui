import {
  Award,
  Cloud,
  Globe,
  LayoutDashboard,
  Pizza,
  ShieldCheck,
  Smartphone,
  Store,
  Users,
  WandSparkles,
} from 'lucide-react'

import type { ChipCarouselItem } from './chip-carousel.types'

/** The app's accent tokens (`--oklch-*`). One of them fills the chip panel. */
export const CHIP_CAROUSEL_COLORS = [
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

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`

export const DEFAULT_ITEMS: ChipCarouselItem[] = [
  {
    id: 'sustainable',
    label: 'Sustainable Sourcing',
    icon: Pizza,
    image: photo('1469474968028-56623f02e42e'),
    alt: 'A valley with a river and mountains at sunset',
    description: 'Ethically sourced ingredients from local farmers.',
  },
  {
    id: 'community',
    label: 'Community Focused',
    icon: Users,
    image: photo('1441974231531-c6227db76b6e'),
    alt: 'Sunlight through a green forest',
    description: 'Building stronger bonds through shared experiences.',
  },
  {
    id: 'global',
    label: 'Global Reach',
    icon: Globe,
    image: photo('1470071459604-3b5ec3a7fe05'),
    alt: 'Misty hills covered in trees',
    description: 'Connecting visionaries across all continents.',
  },
  {
    id: 'award',
    label: 'Award Winning',
    icon: Award,
    image: photo('1506905925346-21bda4d32df4'),
    alt: 'Mountain peaks above the clouds',
    description: 'Recognized excellence in design and innovation.',
  },
  {
    id: 'cloud',
    label: 'Cloud Ready',
    icon: Cloud,
    image: photo('1500530855697-b586d89ba3ee'),
    alt: 'A road winding through a green landscape',
    description: 'Scale your infrastructure with seamless ease.',
  },
  {
    id: 'mobile',
    label: 'Mobile First',
    icon: Smartphone,
    image: photo('1492691527719-9d1e07e534b4'),
    alt: 'A person taking a photo with a phone',
    description: 'A world-class experience on every single device.',
  },
  {
    id: 'analytics',
    label: 'Real-time Analytics',
    icon: LayoutDashboard,
    image: photo('1460925895917-afdab827c52f'),
    alt: 'A laptop showing charts',
    description: 'Insights at your fingertips, updated in real-time.',
  },
  {
    id: 'security',
    label: 'Enterprise Security',
    icon: ShieldCheck,
    image: photo('1502920917128-1aa500764cbd'),
    alt: 'A camera lens close up',
    description: 'Bank-grade security protocols for your data.',
  },
  {
    id: 'magic',
    label: 'Magic Automations',
    icon: WandSparkles,
    image: photo('1511285560929-80b456fea0bc'),
    alt: 'Wedding guests celebrating outdoors',
    description: 'Let AI handle the repetitive tasks for you.',
  },
  {
    id: 'local',
    label: 'Locally Owned',
    icon: Store,
    image: photo('1542038784456-1ea8e935640e'),
    alt: 'A photographer at work',
    description: 'Supporting local businesses and creators.',
  },
]

export const INTERVAL = 3000
/** Px between two chips in the vertical track. */
export const ITEM_HEIGHT = 65
/** How much each step away from the active chip fades it. */
export const CHIP_FADE = 0.22

/** Px the previous and next cards sit to the side. */
export const CARD_OFFSET = 100
export const SIDE_SCALE = 0.85
export const HIDDEN_SCALE = 0.7
/** Degrees the previous and next cards tilt. */
export const SIDE_TILT = 3
export const SIDE_OPACITY = 0.4

const EASE = [0.4, 0, 0.2, 1] as const

export const CHIP_TRANSITION = { type: 'tween', duration: 0.42, ease: EASE } as const
export const CARD_TRANSITION = { type: 'tween', duration: 0.38, ease: EASE } as const
export const CAPTION_TRANSITION = { duration: 0.2, ease: [0.32, 0.72, 0, 1] } as const
export const INSTANT = { duration: 0 } as const
