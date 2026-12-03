import { Bell, BellOff } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import {
  BELL_SWING,
  BELL_SWING_DURATION,
  BLUR,
  EASE_OUT,
  KNOB_SPRING,
  PILL_HEIGHT,
  PILL_SPRING,
  RING_WIDTH,
  SILENT_RED,
  SILENT_WIDTH,
  SWAP_DURATION,
} from './silent-switch.constants'
import type { SilentSwitchProps } from './silent-switch.types'

const blurIn = { opacity: 0, filter: `blur(${BLUR}px)`, transform: 'scale(0.9)' }
const sharp = { opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }

/**
 * The iPhone ring / silent pill. A switch: click, Space or Enter flips it. Ring shakes the bell;
 * Silent widens the pill and grows a red knob around the crossed-out bell.
 */
export function SilentSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  ringLabel = 'Ring',
  silentLabel = 'Silent',
  'aria-label': ariaLabel = 'Silent mode',
  disabled,
  className,
}: SilentSwitchProps) {
  const reduced = useReducedMotion() ?? false
  const [inner, setInner] = useState(defaultChecked)
  const silent = checkedProp ?? inner
  // bumps on every switch to ring so the bell swings again
  const [rings, setRings] = useState(0)

  const toggle = () => {
    const next = !silent
    if (checkedProp === undefined) setInner(next)
    if (!next) setRings((count) => count + 1)
    onCheckedChange?.(next)
  }

  const swap = { duration: reduced ? 0.12 : SWAP_DURATION, ease: EASE_OUT }
  const fade = reduced ? { opacity: 0 } : blurIn

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={silent}
      aria-label={ariaLabel}
      data-slot="silent-switch"
      data-state={silent ? 'silent' : 'ring'}
      disabled={disabled}
      onClick={toggle}
      initial={false}
      animate={{ width: silent ? SILENT_WIDTH : RING_WIDTH }}
      transition={reduced ? { duration: 0 } : PILL_SPRING}
      style={{ height: PILL_HEIGHT }}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center overflow-hidden rounded-full bg-black px-[7px] select-none',
        'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      {/* the knob: a red capsule that grows out of the bell, left edge first */}
      <span className="relative grid h-[26px] w-[58px] shrink-0 place-items-center" aria-hidden="true">
        <motion.span
          className="absolute inset-0 origin-left rounded-full"
          style={{ backgroundColor: SILENT_RED }}
          initial={false}
          animate={
            silent
              ? { opacity: 1, transform: 'scaleX(1)', filter: 'blur(0px)' }
              : reduced
                ? { opacity: 0 }
                : { opacity: 0, transform: 'scaleX(0.45)', filter: `blur(${BLUR}px)` }
          }
          transition={reduced ? swap : { ...KNOB_SPRING, opacity: swap, filter: swap }}
        />
        <AnimatePresence initial={false} mode="popLayout">
          {silent ? (
            <motion.span
              key="off"
              className="relative col-start-1 row-start-1 text-white"
              initial={fade}
              animate={sharp}
              exit={fade}
              transition={swap}
            >
              <BellOff className="size-[17px]" strokeWidth={2.4} fill="currentColor" />
            </motion.span>
          ) : (
            <motion.span
              key={`on-${rings}`}
              className="relative col-start-1 row-start-1 -translate-x-[15px] text-white"
              initial={fade}
              animate={sharp}
              exit={fade}
              transition={swap}
            >
              <motion.span
                className="block origin-top"
                initial={{ rotate: 0 }}
                animate={rings > 0 && !reduced ? { rotate: BELL_SWING } : { rotate: 0 }}
                transition={{ duration: BELL_SWING_DURATION, ease: 'easeOut' }}
              >
                <Bell className="size-[17px]" strokeWidth={2.4} fill="currentColor" />
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {/* the label sits on the right edge and crosses through a blur */}
      <span className="relative ml-auto grid pr-[9px] text-right text-[17px] leading-none font-semibold" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={silent ? 'silent' : 'ring'}
            className="col-start-1 row-start-1 whitespace-nowrap"
            style={{ color: silent ? SILENT_RED : '#ffffff' }}
            initial={fade}
            animate={sharp}
            exit={fade}
            transition={swap}
          >
            {silent ? silentLabel : ringLabel}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  )
}
