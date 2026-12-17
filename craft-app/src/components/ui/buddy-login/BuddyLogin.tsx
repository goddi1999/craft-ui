import { useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { LoginForm } from './buddy-login-form'
import { DEFAULT_CROWD } from './buddy-login.constants'
import type {
  BuddyLoginProps,
  CrowdMood,
  LoginBuddy,
  LoginEntry,
  LoginStatus,
} from './buddy-login.types'
import { awayFrom } from './buddy-login.utils'
import { PeekingBuddy } from './PeekingBuddy'
import { useWatchedField } from './use-watched-field'

/**
 * A login card with a crowd of mushroom buddies behind it. They watch the mouse and what is typed,
 * look away from a password, are startled when it is shown, and cheer once someone is in.
 */
export function BuddyLogin({
  title,
  description,
  footer,
  crowd = DEFAULT_CROWD,
  onLogin,
  className,
  ...props
}: BuddyLoginProps) {
  const reduced = useReducedMotion() === true
  const card = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<LoginStatus>('idle')
  const [revealed, setRevealed] = useState(false)
  const [cardBox, setCardBox] = useState<DOMRect>()
  const { watched, handlers } = useWatchedField()

  const inPassword = watched?.field.name === 'password'
  const mood = toMood({ status, inPassword, revealed })

  const lookAt = (buddy: LoginBuddy) =>
    mood === 'polite' && !buddy.peeks && cardBox
      ? awayFrom(cardBox, buddy.x, buddy.y)
      : watched?.at

  const handleSubmit = async (entry: LoginEntry) => {
    setStatus('sending')
    try {
      await onLogin?.(entry)
      setStatus('done')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section
      {...props}
      data-slot="buddy-login"
      data-mood={mood}
      className={cn(
        'flex w-full justify-center overflow-hidden px-6 py-36 text-foreground',
        className,
      )}
    >
      <div ref={card} className="relative isolate w-90 max-w-full">
        <div aria-hidden className="absolute inset-0 -z-10">
          {crowd.map((buddy, index) => (
            <PeekingBuddy
              key={buddy.id}
              buddy={buddy}
              index={index}
              mood={mood}
              lookAt={lookAt(buddy)}
              reduced={reduced}
            />
          ))}
        </div>

        <div
          className="space-y-6 rounded-[2.25rem] bg-card p-6 pt-9 shadow-2xl shadow-black/30 ring-1 ring-foreground/8 sm:p-8 sm:pt-10"
          onFocus={(event) => {
            setCardBox(card.current?.getBoundingClientRect())
            handlers.onFocus(event)
          }}
          onBlur={handlers.onBlur}
          onInput={(event) => {
            // a new try: they stop being sorry
            if (status === 'failed') setStatus('idle')
            handlers.onInput(event)
          }}
        >
          <div className="space-y-1.5 text-center">
            <h2 className="text-2xl leading-tight font-semibold tracking-tight">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <LoginForm
            status={status}
            revealed={revealed}
            onRevealedChange={setRevealed}
            onSubmit={handleSubmit}
          />
          {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </section>
  )
}

type MoodOptions = { status: LoginStatus; inPassword: boolean; revealed: boolean }

/** How the login went comes first, then the password, then plain curiosity. */
function toMood({ status, inPassword, revealed }: MoodOptions): CrowdMood {
  if (status === 'done') return 'cheering'
  if (status === 'failed') return 'sorry'
  if (status === 'sending' || !inPassword) return 'watching'
  return revealed ? 'startled' : 'polite'
}
