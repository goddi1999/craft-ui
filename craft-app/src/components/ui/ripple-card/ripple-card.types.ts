import type { ComponentProps, Ref } from 'react'

/** Starts a ripple at a point of the viewport, or in the middle of an element. */
export type Ripple = (from: Element | { x: number; y: number }) => void

export type RippleCardHandle = { ripple: Ripple }

export type RippleCardProps = ComponentProps<'div'> & {
  /** How far the content bends, in px. @default 16 */
  bend?: number
  /** Red and blue part from each other where it bends, 0 to 1. @default 0.22 */
  fringe?: number
  /** Blur inside the ring, in px. @default 7 */
  blur?: number
  /** How strong the light of the ring is, 0 to 1. @default 0.85 */
  glow?: number
  /** 2 takes half the time. @default 1 */
  speed?: number
  /** To start a ripple from code. */
  handleRef?: Ref<RippleCardHandle>
}

export type RippleTriggerProps = ComponentProps<'button'>

/** One moment of the ripple. Lengths in CSS px of the card. */
export type RippleMoment = {
  x: number
  y: number
  radius: number
  /** 0 to 1: the pull towards the trigger before the ring leaves. */
  pull: number
  glow: number
  /** 0 to 1: how much of the bend and the blur there is. */
  hold: number
  /** 0 to 1 over the whole ripple. */
  travel: number
}
