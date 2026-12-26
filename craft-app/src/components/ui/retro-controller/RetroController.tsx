import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type FocusEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  RETRO_CONTROLLER_BUTTONS,
  RETRO_CONTROLLER_LABELS,
  RETRO_CONTROLLER_TAP,
} from './retro-controller.constants'
import './retro-controller.css'
import type { RetroControllerButton, RetroControllerProps } from './retro-controller.types'
import { useRetroStage } from './use-retro-stage'

const NONE: readonly RetroControllerButton[] = []
const VIEW_NAMES = { front: 'the front', tilted: 'an angle', apart: 'an angle, taken apart' }

type Ring = { button: RetroControllerButton; x: number; y: number; radius: number }

/**
 * A 16-bit-style game pad in matt clay, modelled in three.js part by part: shell, cross pad in its
 * dish, two pills, and four coloured buttons on their plates. Every button can be pressed with the
 * pointer, with the keyboard, or from outside through `pressed`. Its colours are CSS tokens, so it
 * follows the page's theme.
 */
export function RetroController({
  body = 'bone',
  buttons = 'classic',
  view = 'front',
  pressed = NONE,
  onPress,
  onRelease,
  labels,
  wordmark = 'Craft Pad',
  animated = true,
  className,
  ...props
}: RetroControllerProps) {
  const host = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() === true
  const names = { ...RETRO_CONTROLLER_LABELS, ...labels }
  // buttons pressed with the keyboard go down for a moment, like a tap
  const [taps, setTaps] = useState<readonly RetroControllerButton[]>(NONE)
  const [ring, setRing] = useState<Ring | null>(null)
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const down = useMemo(() => (taps.length ? [...pressed, ...taps] : pressed), [pressed, taps])
  const { stage, failed } = useRetroStage(host, {
    body,
    buttons,
    view,
    pressed: down,
    wordmark,
    select: names.select,
    start: names.start,
    alive: animated && !reduced,
    onPress: (button) => onPress?.(button),
    onRelease: (button) => onRelease?.(button),
  })

  const tap = (button: RetroControllerButton) => {
    onPress?.(button)
    setTaps((held) => [...held, button])
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      setTaps((held) => held.filter((name) => name !== button))
      onRelease?.(button)
    }, RETRO_CONTROLLER_TAP)
    timers.current.add(timer)
  }
  const handleFocus = (button: RetroControllerButton, event: FocusEvent<HTMLButtonElement>) => {
    stage?.setFocused(button)
    // a ring only for the keyboard: the pointer already shows where it is
    const place = event.currentTarget.matches(':focus-visible') && stage?.locate(button)
    setRing(place ? { button, ...place } : null)
  }
  const handleBlur = () => {
    stage?.setFocused(null)
    setRing(null)
  }

  return (
    <div
      data-slot="retro-controller"
      data-body={body}
      data-buttons={buttons}
      data-view={view}
      data-ready={stage !== null || failed}
      className={cn('relative isolate aspect-[2/1] w-full', className)}
      {...props}
    >
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-(--retro-muted-foreground)">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          aria-hidden
          data-slot="retro-controller-stage"
          className={cn(
            'absolute inset-0 touch-manipulation select-none',
            'opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none',
            stage && 'opacity-100',
          )}
        />
      )}
      <div
        role="group"
        aria-label={`Game pad, seen from ${VIEW_NAMES[view]}`}
        data-slot="retro-controller-buttons"
      >
        {RETRO_CONTROLLER_BUTTONS.map((button) => (
          <button
            key={button}
            type="button"
            className="sr-only"
            aria-pressed={down.includes(button)}
            onClick={() => tap(button)}
            onFocus={(event) => handleFocus(button, event)}
            onBlur={handleBlur}
          >
            {names[button]}
          </button>
        ))}
      </div>
      {ring ? (
        <span
          aria-hidden
          data-slot="retro-controller-focus"
          className="pointer-events-none absolute rounded-full ring-2 ring-(--retro-ring) ring-offset-2 ring-offset-transparent"
          style={{
            left: ring.x - ring.radius,
            top: ring.y - ring.radius,
            width: ring.radius * 2,
            height: ring.radius * 2,
          }}
        />
      ) : null}
    </div>
  )
}
