import { useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { CalloutChip, CalloutLine } from './spec-callouts-parts'
import { BUTTON_BLUE, DEFAULT_SPECS } from './spec-callouts.constants'
import type { SpecCalloutsProps } from './spec-callouts.types'

/**
 * A button that annotates itself on hover or keyboard focus: elbow lines draw out of it and
 * chips with its font, shape, padding and colour fade in at their ends. Tap toggles on touch.
 */
export function SpecCallouts({
  children = 'Button',
  specs = DEFAULT_SPECS,
  open: openProp,
  className,
  buttonClassName,
  style,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onFocus,
  onBlur,
  ...buttonProps
}: SpecCalloutsProps) {
  const reduced = useReducedMotion() ?? false
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const open = openProp ?? (hovered || focused || pinned)

  // the lines and chips are laid out from the button's measured size
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  useEffect(() => {
    const button = buttonRef.current
    if (!button) return
    const observer = new ResizeObserver(() =>
      setSize({ width: button.offsetWidth, height: button.offsetHeight }),
    )
    observer.observe(button)
    return () => observer.disconnect()
  }, [])

  const descriptionId = useId()

  return (
    <div data-slot="spec-callouts" className={cn('relative inline-grid', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-describedby={descriptionId}
        {...buttonProps}
        onPointerEnter={(event: PointerEvent<HTMLButtonElement>) => {
          if (event.pointerType === 'mouse') setHovered(true)
          onPointerEnter?.(event)
        }}
        onPointerLeave={(event: PointerEvent<HTMLButtonElement>) => {
          setHovered(false)
          onPointerLeave?.(event)
        }}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          if (event.pointerType !== 'mouse') setPinned((current) => !current)
          onPointerDown?.(event)
        }}
        onFocus={(event: FocusEvent<HTMLButtonElement>) => {
          if (event.currentTarget.matches(':focus-visible')) setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event: FocusEvent<HTMLButtonElement>) => {
          setFocused(false)
          onBlur?.(event)
        }}
        data-open={open}
        style={{ '--spec-blue': BUTTON_BLUE, ...style } as CSSProperties}
        className={cn(
          'relative z-10 cursor-pointer rounded-[12px] bg-[var(--spec-blue)] px-8 py-3 text-base leading-5 font-medium text-white select-none',
          'supports-[corner-shape:squircle]:rounded-[16px] supports-[corner-shape:squircle]:[corner-shape:squircle]',
          'transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] data-[open=true]:bg-[#2563eb]',
          'outline-none focus-visible:ring-2 focus-visible:ring-[var(--spec-blue)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          buttonClassName,
        )}
      >
        {children}
      </button>

      {/* the spec, for screen readers, as the button's description */}
      <span id={descriptionId} className="sr-only">
        {specs.map((spec) => spec.rows.map((row) => `${row.property} ${row.value}`).join(', ')).join('; ')}
      </span>

      {size ? (
        <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20" style={size}>
          <svg
            className="absolute inset-0 overflow-visible text-zinc-400 dark:text-zinc-500"
            width={size.width}
            height={size.height}
          >
            {specs.map((spec) => (
              <CalloutLine key={spec.id} spec={spec} open={open} reduced={reduced} {...size} />
            ))}
          </svg>
          {specs.map((spec) => (
            <CalloutChip key={spec.id} spec={spec} open={open} reduced={reduced} {...size} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
