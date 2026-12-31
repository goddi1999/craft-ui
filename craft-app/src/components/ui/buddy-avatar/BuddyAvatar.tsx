import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import type { BuddyAvatarProps } from './buddy-avatar.types'
import { buddyAvatarVariants } from './buddy-avatar.variants'
import type { HeadPortrait } from './stage/head-studio'

/**
 * The head of the mushroom buddy from the front, as a profile picture. All avatars on a page share
 * one 3D renderer, so a long list of them is fine.
 */
export function BuddyAvatar({
  expression = 'happy',
  color = 'amber',
  skin = 'ink',
  eyeColor = 'auto',
  size,
  shape,
  background = true,
  label = 'Buddy',
  motion = 'still',
  look = 'solid',
  angle = 'front',
  lookAt,
  draw,
  onDrawEnd,
  className,
  style,
  ...props
}: BuddyAvatarProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [portrait, setPortrait] = useState<HeadPortrait | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const movement = reduced ? 'still' : motion
  const first = useEffectEvent(() => ({
    expression,
    color,
    skin,
    eyeColor,
    motion: movement,
    look,
    angle,
    lookAt,
    instant: reduced,
  }))

  useEffect(() => {
    let mounted = true
    let created: HeadPortrait | undefined
    // three.js loads with the first avatar, so other pages never pay for it
    import('./stage/head-studio')
      .then(({ addPortrait }) => {
        if (!mounted || !canvas.current) return
        created = addPortrait(canvas.current, first())
        setPortrait(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.remove()
      setPortrait(null)
    }
  }, [])

  useEffect(
    () =>
      portrait?.update({
        expression,
        color,
        skin,
        eyeColor,
        motion: movement,
        look,
        angle,
        lookAt,
        instant: reduced,
      }),
    [portrait, expression, color, skin, eyeColor, movement, look, angle, lookAt, reduced],
  )

  const settled = useRef<HeadPortrait | null>(null)
  const drawn = useEffectEvent(() =>
    portrait?.drawHead({ still: reduced, onEnd: () => onDrawEnd?.() }),
  )
  useEffect(() => {
    // the first number is where counting starts, not a wish to be drawn
    if (draw !== undefined && settled.current === portrait) drawn()
    settled.current = portrait
  }, [portrait, draw])

  return (
    <span
      data-slot="buddy-avatar"
      data-ready={portrait !== null || failed}
      role={label ? 'img' : undefined}
      aria-label={label ? `${label}, looking ${expression}` : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(buddyAvatarVariants({ size, shape, background }), className)}
      style={{
        backgroundColor: background
          ? `color-mix(in oklab, ${BUDDY_COLORS[color]} 24%, var(--background))`
          : undefined,
        ...style,
      }}
      {...props}
    >
      <canvas
        ref={canvas}
        className={cn(
          'absolute inset-0 size-full opacity-0 transition-opacity duration-200',
          portrait && 'opacity-100',
        )}
      />
    </span>
  )
}
