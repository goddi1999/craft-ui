import { useCallback, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { CURSOR_SPRING, LABEL_SPRING, USER_CURSOR_COLORS } from './user-cursor.constants'
import type { UserCursorProps } from './user-cursor.types'
import { cursorLayout, labelTextHex } from './user-cursor.utils'
import { CursorArrow, CursorLabel } from './user-cursor-parts'
import { useFinePointer, useUserCursor } from './use-user-cursor'

/**
 * A collaborator-style cursor with a name tag. Wrap any area with it: inside, the
 * pointer becomes a coloured arrow that chases it on a spring, turns the way it
 * moves and squeezes on press, with the tag trailing on a softer spring.
 * Touch screens keep the normal behaviour.
 */
export function UserCursor({
  name = 'Sophie',
  color = 'orange',
  labelTextColor = 'white',
  trigger = 'hover',
  showLabel = true,
  hideNativeCursor = true,
  directionalTilt = true,
  size = 28,
  tilt = -14,
  pressScale = 0.92,
  labelTiltStrength = 8,
  cursorSpring = CURSOR_SPRING,
  labelSpring = LABEL_SPRING,
  className,
  children,
  ref,
  ...props
}: UserCursorProps) {
  const root = useRef<HTMLDivElement | null>(null)
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const reduced = useReducedMotion() ?? false
  const enabled = useFinePointer()
  const cursor = useUserCursor(root, {
    enabled,
    trigger,
    tilt,
    directionalTilt,
    pressScale,
    labelTiltStrength,
    cursorSpring,
    labelSpring,
    reduced,
  })

  const layout = cursorLayout(size, tilt)
  const fill = USER_CURSOR_COLORS[color]
  const fade = { opacity: cursor.opacity, fadeScale: cursor.fadeScale }

  return (
    <div
      ref={setRoot}
      data-slot="user-cursor"
      className={cn(
        'relative',
        enabled && hideNativeCursor && 'cursor-none [&_*]:cursor-none!',
        className,
      )}
      {...props}
    >
      {children}
      {enabled ? (
        <div
          aria-hidden
          data-slot="user-cursor-layer"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          <CursorArrow
            x={cursor.arrowX}
            y={cursor.arrowY}
            rotate={cursor.rotate}
            scale={cursor.scale}
            size={size}
            centreX={layout.centreX}
            centreY={layout.centreY}
            color={fill}
            {...fade}
          />
          {showLabel && name ? (
            <CursorLabel
              x={cursor.labelX}
              y={cursor.labelY}
              rotate={cursor.labelRotate}
              scale={cursor.scale}
              left={layout.labelX}
              top={layout.labelY}
              name={name}
              color={fill}
              textColor={labelTextHex(labelTextColor)}
              {...fade}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
