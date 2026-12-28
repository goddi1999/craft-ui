import { use, useImperativeHandle } from 'react'

import { cn } from '@/lib/utils'

import type { RippleCardProps, RippleTriggerProps } from './ripple-card.types'
import { RippleContext } from './ripple-context'
import { ABOVE } from './ripple-stage'
import { useRipple } from './use-ripple'

/** A card whose content bends, blurs and lights up as a ring runs over it. */
export function RippleCard({
  bend = 16,
  fringe = 0.22,
  blur = 7,
  glow = 0.85,
  speed = 1,
  handleRef,
  className,
  children,
  ...props
}: RippleCardProps) {
  const { card, canvas, ripple, prepare } = useRipple({ bend, fringe, blur, glow, speed })
  useImperativeHandle(handleRef, () => ({ ripple }))

  return (
    <RippleContext value={ripple}>
      <div
        ref={card}
        data-slot="ripple-card"
        className={cn(
          'relative isolate overflow-hidden rounded-xl bg-card text-card-foreground',
          className,
        )}
        {...props}
        onPointerEnter={(event) => {
          props.onPointerEnter?.(event)
          prepare()
        }}
        onFocus={(event) => {
          props.onFocus?.(event)
          prepare()
        }}
      >
        {children}
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 size-full"
        />
      </div>
    </RippleContext>
  )
}

/** The button the ring starts from. It stays sharp above the ripple. */
export function RippleTrigger({ className, onClick, ...props }: RippleTriggerProps) {
  const ripple = use(RippleContext)

  return (
    <button
      type="button"
      data-slot="ripple-trigger"
      {...{ [ABOVE]: '' }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) ripple?.(event.currentTarget)
      }}
      className={cn(
        'relative z-20 rounded-full transition-transform duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.94]',
        className,
      )}
      {...props}
    />
  )
}
