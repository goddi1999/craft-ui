import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Bell } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { EASE_OUT, INK, MORPH, PILL_BG } from './video-card.constants'

/** A grey action pill: icon and label, pressed down a touch on press. */
export function ActionPill({ className, children, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'flex h-[7.8cqw] shrink-0 items-center gap-[1.5cqw] rounded-full px-[2.9cqw] text-[3cqw] font-semibold transition-[background-color,scale] duration-150 ease-out hover:bg-neutral-200 active:scale-[0.96]',
        className,
      )}
      style={{ backgroundColor: PILL_BG, color: INK }}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Black "Subscribe" pill that turns into a grey "Subscribed" one. The pill re-sizes with a
 * layout spring while the labels swap through a short blur, so it reads as one shape morphing.
 */
export function SubscribeButton({
  subscribed,
  onToggle,
  channel,
}: {
  subscribed: boolean
  onToggle: () => void
  channel: string
}) {
  const reduced = useReducedMotion() ?? false
  const label: ReactNode = subscribed ? (
    <>
      <Bell className="size-[3.3cqw] stroke-[2.2]" />
      Subscribed
    </>
  ) : (
    'Subscribe'
  )

  return (
    <motion.button
      type="button"
      layout={!reduced}
      aria-pressed={subscribed}
      aria-label={subscribed ? `Unsubscribe from ${channel}` : `Subscribe to ${channel}`}
      onClick={onToggle}
      transition={{ layout: MORPH }}
      className="ml-auto flex h-[7.8cqw] shrink-0 items-center overflow-hidden px-[3.4cqw] text-[3.1cqw] font-semibold transition-[background-color,color] duration-200 ease-out active:scale-[0.96]"
      style={{
        borderRadius: 9999,
        backgroundColor: subscribed ? PILL_BG : INK,
        color: subscribed ? INK : '#fff',
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={subscribed ? 'on' : 'off'}
          layout={reduced ? false : 'position'}
          initial={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', transform: 'translateY(40%)' }}
          animate={{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(0%)' }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', transform: 'translateY(-40%)' }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="flex items-center gap-[1.2cqw] whitespace-nowrap"
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}
