import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Droplet } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { Petal, PickRipple, type PickPoint } from './petal-color-picker-parts'
import {
  CENTER_COLOR,
  CLOSE_DURATION,
  DISC_GAP,
  DISC_SIZE,
  DROP_BUTTON_CLASS,
  EASE_OUT,
  INNER_COLORS,
  OPEN_SPRING,
  OUTER_COLORS,
  PICK_HOLD_MS,
  RIM_GRADIENT,
  TOOLBAR_BUTTON_CLASS,
} from './petal-color-picker.constants'
import type { PetalColorPickerProps } from './petal-color-picker.types'
import { placePetals } from './petal-color-picker.utils'

/**
 * A toolbar button that blooms a round glass colour picker above itself. Petals grow on hover
 * and focus; picking one sets the colour and folds the flower back into the button. As a `wheel`
 * there is no button: the flower sits in the page and stays open.
 */
export function PetalColorPicker({
  variant = 'dock',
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
  const isWheel = variant === 'wheel'
  const [popupOpen, setOpen] = useState(defaultOpen)
  const open = !isWheel && popupOpen
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? center.value)
  const value = valueProp ?? uncontrolled
  const [active, setActive] = useState<string | null>(null)

  const petals = useMemo(() => placePetals({ outer, inner, center }, size), [outer, inner, center, size])
  const byOrder = useMemo(() => [...petals].sort((a, b) => a.order - b.order), [petals])
  const selectedOrder = byOrder.find((petal) => petal.value === value)?.order ?? 0
  const [focusOrder, setFocusOrder] = useState(selectedOrder)

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const petalRefs = useRef<(HTMLButtonElement | null)[]>([])
  const discId = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const [ripple, setRipple] = useState<(PickPoint & { id: number }) | null>(null)
  // bumps on every pick so the droplet pops even after the flower has folded away
  const [picks, setPicks] = useState(0)

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const close = (returnFocus: boolean) => {
    window.clearTimeout(closeTimer.current)
    setOpen(false)
    setRipple(null)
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

  const pick = (next: string, point: { x: number; y: number }, byPointer: boolean) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
    setPicks((count) => count + 1)
    // keyboard picks and reduced motion fold straight away; a pointer pick holds the flower
    // open a beat so the ripple is seen
    if (!byPointer || reduced) {
      close(true)
      return
    }
    setRipple({ x: point.x, y: point.y, color: next, id: picks + 1 })
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => close(true), PICK_HOLD_MS)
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

  const isUnpicked = value === center.value
  // the glow under the disc takes the colour you are pointing at
  const glow = active ?? value
  const discTransition = reduced ? { duration: 0.15 } : OPEN_SPRING
  const discFrom = reduced
    ? { opacity: 0, transform: 'translateY(0px) scale(1)' }
    : isWheel
      ? { opacity: 0, transform: 'translateY(0px) scale(0.9)' }
      : { opacity: 0, transform: `translateY(${DISC_GAP + 18}px) scale(0.22)` }

  return (
    <div ref={rootRef} data-slot="petal-color-picker" className={cn('relative inline-flex', className)} {...props}>
      {isWheel ? null : (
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
          className={
            variant === 'drop'
              ? cn(DROP_BUTTON_CLASS, open && 'bg-current/10')
              : cn(TOOLBAR_BUTTON_CLASS, open && 'bg-white/[.09] text-[#c9cbcf]')
          }
        >
          <motion.span
            key={picks}
            aria-hidden="true"
            className="grid place-items-center"
            initial={picks === 0 || reduced ? false : { transform: 'scale(0.8)' }}
            animate={{ transform: 'scale(1)' }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.35, delay: PICK_HOLD_MS / 1000 }}
          >
            <Droplet
              className="size-[18px] transition-[fill] duration-200"
              strokeWidth={1.75}
              style={{
                fill: isUnpicked ? 'transparent' : value,
                // on a page a pale colour needs the outline to stay visible
                color: isUnpicked || variant === 'drop' ? undefined : value,
              }}
            />
          </motion.span>
        </button>
      )}

      <AnimatePresence>
        {open || isWheel ? (
          <motion.div
            key="disc"
            id={discId}
            role={isWheel ? 'group' : 'dialog'}
            aria-label={`${label} picker`}
            className={isWheel ? 'relative' : 'absolute left-1/2 z-20 origin-bottom'}
            style={{
              width: size,
              height: size,
              ...(isWheel ? {} : { bottom: `calc(100% + ${DISC_GAP}px)`, marginLeft: -size / 2 }),
            }}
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
            <div ref={groupRef} role="radiogroup" aria-label={`${label}s`} className="absolute inset-0">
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
                  onPick={(byPointer) => pick(petal.value, petal, byPointer)}
                  onActive={setActive}
                  onKeyDown={(event) => onPetalKeyDown(event, petal.order)}
                />
              ))}
            </div>
            {ripple ? <PickRipple key={ripple.id} point={ripple} size={size} sourceRef={groupRef} /> : null}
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
