import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Droplet } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { Petal } from './petal-color-picker-parts'
import {
  CENTER_COLOR,
  CLOSE_DURATION,
  DISC_GAP,
  DISC_SIZE,
  EASE_OUT,
  INNER_COLORS,
  OPEN_SPRING,
  OUTER_COLORS,
  RIM_GRADIENT,
  TOOLBAR_BUTTON_CLASS,
} from './petal-color-picker.constants'
import type { PetalColorPickerProps } from './petal-color-picker.types'
import { placePetals } from './petal-color-picker.utils'

/**
 * A toolbar button that blooms a round glass colour picker above itself. Petals grow on hover
 * and focus; picking one sets the colour and folds the flower back into the button.
 */
export function PetalColorPicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  outer = OUTER_COLORS,
  inner = INNER_COLORS,
  center = CENTER_COLOR,
  size = DISC_SIZE,
  defaultOpen = false,
  label = 'Colour',
  className,
  ...props
}: PetalColorPickerProps) {
  const reduced = useReducedMotion() ?? false
  const [open, setOpen] = useState(defaultOpen)
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? center.value)
  const value = valueProp ?? uncontrolled
  const [active, setActive] = useState<string | null>(null)

  const petals = useMemo(() => placePetals(outer, inner, center, size), [outer, inner, center, size])
  const byOrder = useMemo(() => [...petals].sort((a, b) => a.order - b.order), [petals])
  const selectedOrder = byOrder.find((petal) => petal.value === value)?.order ?? 0
  const [focusOrder, setFocusOrder] = useState(selectedOrder)

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const petalRefs = useRef<(HTMLButtonElement | null)[]>([])
  const discId = useId()

  const close = (returnFocus: boolean) => {
    setOpen(false)
    setActive(null)
    if (returnFocus) triggerRef.current?.focus()
  }

  const openFlower = () => {
    setFocusOrder(selectedOrder)
    setOpen(true)
  }

  // focus moves into the flower once it opens, onto the colour already picked
  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => petalRefs.current[focusOrder]?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
    // only on open: later focus moves come from the arrow keys
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // a press anywhere else folds it away
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setActive(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const pick = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
    close(true)
  }

  const moveFocus = (order: number) => {
    const count = byOrder.length
    const next = (order + count) % count
    setFocusOrder(next)
    petalRefs.current[next]?.focus()
  }

  const onPetalKeyDown = (event: KeyboardEvent<HTMLButtonElement>, order: number) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => moveFocus(order + 1),
      ArrowDown: () => moveFocus(order + 1),
      ArrowLeft: () => moveFocus(order - 1),
      ArrowUp: () => moveFocus(order - 1),
      Home: () => moveFocus(0),
      End: () => moveFocus(byOrder.length - 1),
      Escape: () => close(true),
      Tab: () => close(false),
    }
    const handler = keys[event.key]
    if (!handler) return
    if (event.key !== 'Tab') event.preventDefault()
    handler()
  }

  // the glow under the disc takes the colour you are pointing at
  const glow = active ?? value
  const discTransition = reduced ? { duration: 0.15 } : OPEN_SPRING
  const discFrom = reduced
    ? { opacity: 0, transform: 'translateY(0px) scale(1)' }
    : { opacity: 0, transform: `translateY(${DISC_GAP + 18}px) scale(0.22)` }

  return (
    <div ref={rootRef} data-slot="petal-color-picker" className={cn('relative inline-flex', className)} {...props}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? discId : undefined}
        onClick={() => (open ? close(false) : openFlower())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp' && !open) {
            event.preventDefault()
            openFlower()
          }
        }}
        className={cn(TOOLBAR_BUTTON_CLASS, open && 'bg-white/[.09] text-[#c9cbcf]')}
      >
        <Droplet
          aria-hidden="true"
          className="size-[18px] transition-[fill] duration-200"
          strokeWidth={1.75}
          style={{ fill: value === center.value ? 'transparent' : value, color: value === center.value ? undefined : value }}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="disc"
            id={discId}
            role="dialog"
            aria-label={`${label} picker`}
            className="absolute left-1/2 z-20 origin-bottom"
            style={{ width: size, height: size, bottom: `calc(100% + ${DISC_GAP}px)`, marginLeft: -size / 2 }}
            initial={discFrom}
            animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
            exit={{ ...discFrom, transition: { duration: CLOSE_DURATION, ease: EASE_OUT } }}
            transition={discTransition}
          >
            {/* the petals bleed colour around the glass, strongest where you point */}
            <div
              aria-hidden="true"
              className="absolute -inset-[7%] rounded-full opacity-45 blur-[18px]"
              style={{ background: RIM_GRADIENT }}
            />
            <div
              aria-hidden="true"
              className="absolute -inset-[4%] rounded-full opacity-55 blur-[22px] transition-[background-color] duration-200"
              style={{ backgroundColor: glow }}
            />
            {/* conic rim, then the dark glass inside it */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full p-[1.5px] shadow-[0_18px_40px_-12px_rgb(0_0_0/.55)]"
              style={{ background: RIM_GRADIENT }}
            >
              <div className="size-full rounded-full bg-[radial-gradient(circle_at_50%_30%,#2c2a2f_0%,#18181b_55%,#0f1012_100%)] shadow-[0_0_0_3px_#151517_inset,0_10px_24px_-6px_rgb(255_255_255/.06)_inset]" />
            </div>
            <div role="radiogroup" aria-label={`${label}s`} className="absolute inset-0">
              {petals.map((petal) => (
                <Petal
                  key={`${petal.ring}-${petal.value}-${petal.order}`}
                  petal={petal}
                  selected={petal.value === value}
                  focusable={petal.order === focusOrder}
                  reduced={reduced}
                  buttonRef={(node) => {
                    petalRefs.current[petal.order] = node
                  }}
                  onPick={() => pick(petal.value)}
                  onActive={setActive}
                  onKeyDown={(event) => onPetalKeyDown(event, petal.order)}
                />
              ))}
            </div>
            {/* glass sheen over everything, clicks pass through */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-full bg-[linear-gradient(180deg,rgb(255_255_255/.10),transparent_38%,transparent_70%,rgb(255_255_255/.04))]"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
