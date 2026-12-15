import { Slot } from '@radix-ui/react-slot'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

export type NeuTitleProps = ComponentProps<'h2'> & {
  /** Uses the child element, for another heading level. @default false */
  asChild?: boolean
  /**
   * Letters in the colour of the surface, shaped by shadows alone. They are hard to read, so keep
   * this for large decorative words. @default false
   */
  embossed?: boolean
}

export function NeuTitle({
  asChild = false,
  embossed = false,
  className,
  ...props
}: NeuTitleProps) {
  const Comp = asChild ? Slot : 'h2'
  return (
    <Comp
      data-slot="neu-title"
      className={cn(
        'text-2xl leading-tight font-bold tracking-tight text-balance',
        embossed &&
          'text-7xl text-(--neu-surface) [text-shadow:4px_4px_8px_var(--neu-shade),-4px_-4px_7px_var(--neu-light)]',
        className,
      )}
      {...props}
    />
  )
}

export type NeuSubtitleProps = ComponentProps<'p'> & { asChild?: boolean }

/** A short line over or under a title, in the accent. */
export function NeuSubtitle({ asChild = false, className, ...props }: NeuSubtitleProps) {
  const Comp = asChild ? Slot : 'p'
  return (
    <Comp
      data-slot="neu-subtitle"
      className={cn('text-lg leading-snug font-medium text-(--neu-label)', className)}
      {...props}
    />
  )
}

export function NeuText({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="neu-text"
      className={cn('text-sm leading-relaxed text-pretty text-(--neu-muted)', className)}
      {...props}
    />
  )
}
