import { useId } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { BILL_Y, FACE_PATH, FOLD_PATH, HAT_PATH, MONO, VIEW } from './buddy-mark.constants'
import type { BuddyMarkProps } from './buddy-mark.types'
import { eyePath, faceOf, mouthPath, paletteOf } from './buddy-mark.utils'
import { buddyMarkVariants } from './buddy-mark.variants'

/**
 * The head of the mushroom buddy as a flat mark: no light, no wool, only matt shapes, so it stays
 * sharp at any size and needs no 3D. It has the same colours and faces as the toy, and in one
 * colour it works as a logo.
 */
export function BuddyMark({
  expression = 'happy',
  color = 'amber',
  skin = 'ink',
  eyeColor = 'auto',
  tone = 'color',
  size,
  shape,
  background = false,
  label = 'Buddy',
  className,
  style,
  ...props
}: BuddyMarkProps) {
  const id = useId()
  const mono = tone === 'mono'
  const paint = mono ? MONO : paletteOf(color, skin, eyeColor)
  const { eyes, mouth } = faceOf(expression)

  const art = (
    <>
      <path d={HAT_PATH} fill={paint.hat} />
      <path d={FOLD_PATH} fill={paint.fold} stroke={paint.line} strokeWidth={0.03} />
      {/* the line runs outside the face, so it cuts into the hat only */}
      <path
        d={FACE_PATH}
        fill={paint.head}
        stroke={paint.line}
        strokeWidth={0.14}
        paintOrder="stroke"
      />
      <path d={eyePath(eyes[0], -1)} fill={paint.eye} />
      <path d={eyePath(eyes[1], 1)} fill={paint.eye} />
      <ellipse
        cy={-BILL_Y}
        rx={mouth.billWidth / 2}
        ry={mouth.billHeight / 2}
        fill={paint.bill}
        stroke={paint.line}
        strokeWidth={0.07}
      />
      <path d={mouthPath(mouth)} fill={paint.mouth} />
    </>
  )

  return (
    <span
      data-slot="buddy-mark"
      data-tone={tone}
      data-expression={expression}
      role={label ? 'img' : undefined}
      aria-label={label ? `${label}, looking ${expression}` : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(buddyMarkVariants({ size, shape, background }), className)}
      style={{
        backgroundColor: background
          ? mono
            ? 'color-mix(in oklab, currentColor 12%, transparent)'
            : `color-mix(in oklab, ${BUDDY_COLORS[color]} 24%, var(--background))`
          : undefined,
        ...style,
      }}
      {...props}
    >
      <svg viewBox={background ? VIEW.padded : VIEW.bare} className="absolute inset-0 size-full">
        {mono ? (
          <>
            <mask id={`${id}-cut`} x="-3" y="-3" width="6" height="6" maskUnits="userSpaceOnUse">
              {art}
            </mask>
            <rect x="-3" y="-3" width="6" height="6" fill="currentColor" mask={`url(#${id}-cut)`} />
          </>
        ) : (
          art
        )}
      </svg>
    </span>
  )
}
