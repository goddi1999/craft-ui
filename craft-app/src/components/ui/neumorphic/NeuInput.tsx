import { useId, type ComponentProps, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

export type NeuInputProps = ComponentProps<'input'> & {
  label: ReactNode
  /** Shown under the field, until there is an error. */
  hint?: ReactNode
  /** Marks the field as invalid and says why. */
  error?: ReactNode
  /** Goes in front of the text. */
  icon?: ReactNode
}

/** A form field pressed into the surface, with its label, hint and error wired up. */
export function NeuInput({ label, hint, error, icon, id, className, ...props }: NeuInputProps) {
  const ownId = useId()
  const inputId = id ?? ownId
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div data-slot="neu-input" className={cn('flex w-full flex-col gap-2', className)}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <div
        className={cn(
          'neu-inset relative flex h-12 items-center [--neu-depth:0.5] [--neu-radius:0.875rem]',
          'outline-2 outline-offset-2 outline-transparent transition-[outline-color] duration-150 ease-out',
          'focus-within:outline-(--neu-label) has-aria-invalid:outline-(--neu-error) has-disabled:opacity-50',
          '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-(--neu-muted)',
        )}
      >
        {icon && <span className="pointer-events-none absolute left-4">{icon}</span>}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'size-full min-w-0 rounded-[inherit] bg-transparent px-4 text-base outline-none placeholder:text-(--neu-muted) disabled:cursor-not-allowed sm:text-sm',
            icon && 'pl-11',
          )}
          {...props}
        />
      </div>
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={cn('text-xs', error ? 'text-(--neu-error)' : 'text-(--neu-muted)')}
        >
          {message}
        </p>
      )}
    </div>
  )
}
