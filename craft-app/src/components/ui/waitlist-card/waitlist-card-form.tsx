import { Check, LoaderCircle } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

import { SWAP } from './waitlist-card.constants'
import type { WaitlistEntry } from './waitlist-card.types'

const FIELD =
  'h-11 w-full rounded-xl bg-muted px-3.5 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring'

const FACE = {
  idle: 'Join waitlist',
  sending: <LoaderCircle aria-label="Joining" className="size-4.5 animate-spin" />,
  done: (
    <>
      <Check aria-hidden className="size-4" /> You’re on the list
    </>
  ),
} as const

type WaitlistFormProps = {
  onJoin: (entry: WaitlistEntry) => Promise<void>
}

/** The browser checks the fields; this only sends them and shows how it went. */
export function WaitlistForm({ onJoin }: WaitlistFormProps) {
  const reduced = useReducedMotion() === true
  const [status, setStatus] = useState<keyof typeof FACE>('idle')
  const [failed, setFailed] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== 'idle') return
    const data = new FormData(event.currentTarget)
    setFailed(false)
    setStatus('sending')
    try {
      await onJoin({
        name: String(data.get('name')).trim(),
        email: String(data.get('email')).trim(),
        team: data.get('team') === 'on',
      })
      setStatus('done')
    } catch {
      setFailed(true)
      setStatus('idle')
    }
  }

  return (
    <form data-slot="waitlist-card-form" onSubmit={handleSubmit}>
      <fieldset disabled={status !== 'idle'} className="space-y-1.5">
        <input
          name="name"
          required
          autoComplete="name"
          aria-label="Full name"
          placeholder="Full name"
          className={FIELD}
        />
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-label="Email"
          placeholder="your@email.com"
          className={FIELD}
        />
        <label className="flex w-fit items-center gap-2.5 py-3 text-sm">
          <Checkbox name="team" className="size-4.5 rounded-md border-transparent bg-muted" />I
          would like to enrol a team
        </label>
      </fieldset>
      <button
        type="submit"
        data-status={status}
        aria-disabled={status !== 'idle' || undefined}
        className={cn(
          'grid h-11 w-full place-items-center overflow-hidden rounded-xl text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'bg-[oklch(from_oklch(var(--oklch-blue))_calc(l-0.16)_calc(c+0.06)_calc(h+14))]',
          'transition-[scale] duration-150 ease-out active:scale-[0.98]',
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={status}
            className="flex items-center gap-2"
            initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : 12}px)` }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: `translateY(${reduced ? 0 : -12}px)` }}
            transition={SWAP}
          >
            {FACE[status]}
          </motion.span>
        </AnimatePresence>
      </button>
      {failed && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          That did not go through. Try again.
        </p>
      )}
    </form>
  )
}
