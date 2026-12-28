import { motion, useTransform, type MotionValue } from 'motion/react'

import { cn } from '@/lib/utils'

import { MARKS_PER_WORD } from './swipe-backspace.constants'

type ScrubTrackProps = {
  active: boolean
  x: MotionValue<number>
  /** Px the key can travel, and px for each word. */
  travel: number
  step: number
  keyWidth: number
}

/** The ruler that grows out of the key: grey ahead of the key, blue where it has been. */
export function ScrubTrack({ active, x, travel, step, keyWidth }: ScrubTrackProps) {
  const swept = useTransform(x, (at) => `inset(0 0 0 calc(100% - ${keyWidth / 2 - at}px))`)
  const gap = step / MARKS_PER_WORD
  const marks = gap > 1 ? Math.floor((travel + keyWidth / 2 - 8) / gap) + 1 : 0

  const ruler = (tone: string) =>
    Array.from({ length: marks }, (_, index) => (
      <span
        key={index}
        style={{ right: keyWidth / 2 + index * gap }}
        className={cn(
          'absolute top-1/2 w-px -translate-y-1/2',
          index % MARKS_PER_WORD === 0 ? 'h-3' : 'h-1.5 opacity-60',
          tone,
        )}
      />
    ))

  return (
    <span
      aria-hidden="true"
      style={{ clipPath: active ? 'inset(0 0 0 0 round 6px)' : 'inset(0 0 0 100% round 6px)' }}
      className="pointer-events-none absolute inset-0 rounded-md bg-[#c4ccd2] shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)] transition-[clip-path] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none dark:bg-[#30343a]"
    >
      {ruler('bg-[#5f6a72] dark:bg-[#9aa3ab]')}
      <motion.span
        style={{ clipPath: swept }}
        className="absolute inset-0 rounded-md bg-[#bfdafd] dark:bg-[#173a6b]"
      >
        {ruler('bg-[#2f74d8] dark:bg-[#7fb2ff]')}
      </motion.span>
    </span>
  )
}
