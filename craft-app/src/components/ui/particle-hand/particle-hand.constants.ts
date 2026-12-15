import type { HandGesture, HandMotion, HandSide, HandVariant } from './particle-hand.types'

export const HAND_VARIANTS = ['particles', 'lines', 'glow'] as const satisfies HandVariant[]
export const HAND_MOTIONS = ['sway', 'spin', 'still'] as const satisfies HandMotion[]
export const HAND_SIDES = ['right', 'left'] as const satisfies HandSide[]
export const HAND_GESTURES = [
  'point',
  'open',
  'offer',
  'two',
  'touch',
  'aim',
  'reach',
  'pinch',
] as const satisfies HandGesture[]

export const GESTURE_LABELS: Record<HandGesture, string> = {
  point: 'Hand pointing up',
  open: 'Open hand',
  offer: 'Hand offered for a handshake',
  two: 'Hand with two fingers raised',
  touch: 'Hand reaching out to touch',
  aim: 'Hand with index finger and thumb extended',
  reach: 'Relaxed hand reaching up',
  pinch: 'Hand pinching',
}
