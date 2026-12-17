import { Check, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { FormEvent } from 'react'

import { SoftFieldGroup, SoftInput } from '@/components/ui/soft-field'
import { cn } from '@/lib/utils'

import { SWAP } from './buddy-login.constants'
import type { LoginEntry, LoginStatus } from './buddy-login.types'

const FACE = {
  idle: 'Log in',
  failed: 'Log in',
  sending: <LoaderCircle aria-label="Logging in" className="size-4.5 animate-spin" />,
  done: (
    <>
      <Check aria-hidden className="size-4" /> Welcome back
    </>
  ),
} as const

type LoginFormProps = {
  status: LoginStatus
  /** The password can be read. */
  revealed: boolean
  onRevealedChange: (revealed: boolean) => void
  onSubmit: (entry: LoginEntry) => void
}

/** The browser checks the fields; this only sends them and shows how it went. */
export function LoginForm({ status, revealed, onRevealedChange, onSubmit }: LoginFormProps) {
  const reduced = useReducedMotion() === true
  const busy = status === 'sending' || status === 'done'
  const failed = status === 'failed'
  const RevealIcon = revealed ? EyeOff : Eye
  const shift = reduced ? 0 : 12

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    onSubmit({ email: String(data.get('email')).trim(), password: String(data.get('password')) })
  }

  return (
    <form data-slot="buddy-login-form" onSubmit={handleSubmit} className="space-y-3">
      <SoftFieldGroup aria-label="Your login">
        <SoftInput
          label="Email"
          icon={Mail}
          raised
          name="email"
          type="email"
          required
          readOnly={busy}
          autoComplete="email"
          aria-invalid={failed || undefined}
        />
        <div className="relative">
          <SoftInput
            label="Password"
            icon={LockKeyhole}
            clearable={false}
            name="password"
            type={revealed ? 'text' : 'password'}
            required
            readOnly={busy}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={failed || undefined}
            className="pr-12"
          />
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={revealed}
            // the field keeps the focus, so that the keyboard of a phone stays open
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => onRevealedChange(!revealed)}
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground outline-none transition-[scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <RevealIcon aria-hidden className="size-4" />
          </button>
        </div>
      </SoftFieldGroup>

      <button
        type="submit"
        data-status={status}
        aria-disabled={busy || undefined}
        className={cn(
          'grid h-12 w-full place-items-center overflow-hidden rounded-3xl bg-foreground text-sm font-semibold text-background outline-none',
          'transition-[scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98]',
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={failed ? 'idle' : status}
            className="flex items-center gap-2"
            initial={{ opacity: 0, transform: `translateY(${shift}px)` }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: `translateY(${-shift}px)` }}
            transition={SWAP}
          >
            {FACE[status]}
          </motion.span>
        </AnimatePresence>
      </button>
      {failed && (
        <p role="alert" className="text-center text-xs text-destructive">
          That email and password do not match. Try again.
        </p>
      )}
    </form>
  )
}
