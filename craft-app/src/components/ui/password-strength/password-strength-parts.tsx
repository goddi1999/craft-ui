import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect } from 'react'

import { EYE_SPRING, PUPIL_HIDDEN, SLASH_LENGTH } from './password-strength.constants'
import { clamp, springFor } from './password-strength.utils'

export function EyeToggle({
  visible,
  controls,
  reduced,
  onToggle,
}: {
  visible: boolean
  controls: string
  reduced: boolean
  onToggle: () => void
}) {
  const open = useMotionValue(visible ? 1 : 0)
  const slashOffset = useTransform(open, (v) => SLASH_LENGTH * clamp(v, 0, 1))
  const pupil = useTransform(open, (v) => PUPIL_HIDDEN + (1 - PUPIL_HIDDEN) * clamp(v, 0, 1))

  useEffect(() => {
    animate(open, visible ? 1 : 0, springFor(EYE_SPRING, reduced))
  }, [visible, reduced, open])

  useEffect(() => () => open.stop(), [open])

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? 'Hide password' : 'Show password'}
      aria-pressed={visible}
      aria-controls={controls}
      className="grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
      >
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
        <motion.circle
          cx="12"
          cy="12"
          r="2.8"
          style={{ scale: pupil, transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        {/* drawn while hidden, wiped away when shown */}
        <motion.path
          d="M4.5 4.5l15 15"
          style={{ strokeDasharray: SLASH_LENGTH, strokeDashoffset: slashOffset }}
        />
      </svg>
    </button>
  )
}
